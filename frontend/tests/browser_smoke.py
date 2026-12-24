"""Browser tests with synthetic intercepted API responses; never touches hosted API/data."""
import os
import json
from datetime import datetime, timedelta, timezone
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright, expect

BASE = os.getenv("BASE_URL", "http://localhost:4173")
API = "http://localhost:3000"
today = datetime.now(timezone.utc).replace(hour=8,minute=0,second=0,microsecond=0)
monday = today - timedelta(days=today.weekday())
future = today + timedelta(days=1)
service = {"id":"s1","name":"Corte","description":"Corte demonstrativo","duration":60,"price":50}
other_service = {"id":"s2","name":"Escova","description":"Escova demonstrativa","duration":60,"price":40}
pro = {"id":"p1","user":{"id":"u-professional","name":"Ana Demo"},"services":[{"service":service}]}
def entry(id, when, status, customer="Cliente Demo", svc=service):
    return {"id":id,"startAt":when.isoformat(),"endAt":(when+timedelta(hours=1)).isoformat(),
            "status":status,"customer":{"name":customer},"professional":pro,"service":svc}
records = [entry("a",monday+timedelta(hours=2),"COMPLETED"),
           entry("b",future,"SCHEDULED",svc=other_service),
           entry("c",monday+timedelta(hours=4),"CANCELLED"),
           entry("d",monday+timedelta(hours=6),"NO_SHOW","Outro Demo")]
users = {r:{"id":"u-"+r.lower(),"name":r.title()+" Demo","role":r} for r in ("CUSTOMER","PROFESSIONAL","MANAGER")}
failure = False
requests = []
errors = []
def mock(route):
    request=route.request
    parts=urlparse(request.url)
    path=parts.path
    method=request.method
    role=request.headers.get("authorization","").removeprefix("Bearer ")
    if method == "OPTIONS":
        route.fulfill(status=204,headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"GET,POST,PATCH,OPTIONS"})
        return
    requests.append((role,method,path,parts.query))
    status=200
    if path=="/auth/login":
        payload=json.loads(request.post_data)
        role=payload["email"].split("@")[0].upper()
        data={"user":users[role],"access_token":role}
    elif path=="/appointments" and method=="GET":
        if failure:
            status=503
            data={"message":"Synthetic test error"}
        else:
            data=records if role!="CUSTOMER" else records[:3]
            query=parse_qs(parts.query)
            if "startDate" in query:
                lo=datetime.fromisoformat(query["startDate"][0].replace("Z","+00:00"))
                hi=datetime.fromisoformat(query["endDate"][0].replace("Z","+00:00"))
                data=[x for x in data if lo<=datetime.fromisoformat(x["startAt"])<=hi]
    elif path=="/appointments/availability":
        data=["09:00","10:00"]
    elif path=="/appointments" and method=="POST":
        data={"id":"new-demo"}
    elif path=="/professionals":
        data=[pro]
    elif path.startswith("/professionals/by-user/"):
        data=pro
    elif path=="/services":
        data=[service,other_service]
    else:
        data=[]
    route.fulfill(status=status,json=data,headers={"Access-Control-Allow-Origin":"*"})

options={}
if os.getenv("CHROMIUM_PATH"):
    options["executable_path"]=os.environ["CHROMIUM_PATH"]
with sync_playwright() as p:
    browser=p.chromium.launch(**options)
    page=browser.new_page(viewport={"width":1280,"height":850},reduced_motion="reduce")
    page.route(API+"/**", mock)
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.on("request",lambda req: None if req.url.startswith((BASE+"/",API+"/")) else errors.append("External request: "+req.url))
    def login(role):
        page.goto(BASE+"/")
        page.get_by_label("E-mail").fill(role.lower()+"@example.test")
        page.get_by_label("Senha",exact=True).fill("synthetic-only")
        page.get_by_role("button",name="Entrar").click()
    def mobile_check():
        for width in (375,768,1280):
            page.set_viewport_size({"width":width,"height":850})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (page.url,width)
    page.goto(BASE+"/customer/history")
    expect(page).to_have_url(BASE+"/")
    expect(page.get_by_text("Demonstração com contas fictícias",exact=False)).to_be_visible()
    login("CUSTOMER")
    expect(page).to_have_url(BASE+"/customer/appointments")
    expect(page.get_by_role("heading",name="Agendamentos")).to_be_visible()
    page.get_by_text("Ana Demo",exact=True).wait_for()
    page.get_by_role("combobox").select_option("s1")
    page.locator('input[type=date]').fill(future.date().isoformat())
    page.get_by_role("button",name="Buscar horários").click()
    expect(page.get_by_role("button",name="09:00")).to_be_visible()
    page.get_by_role("button",name="09:00").click()
    expect(page.get_by_role("heading",name="Confirmar agendamento")).to_be_visible()
    page.get_by_role("button",name="Cancelar",exact=True).click()
    page.get_by_role("link",name="Meus horários").click()
    expect(page).to_have_url(BASE+"/customer/history")
    expect(page.get_by_role("heading",name="Meus horários")).to_be_visible()
    expect(page.locator(".timeline-item")).to_have_count(3)
    expect(page.locator(".timeline-item").get_by_text("Outro Demo")).to_have_count(0)
    page.get_by_label("Período").select_option("upcoming")
    expect(page.locator(".timeline-item")).to_have_count(1)
    page.get_by_label("Status",exact=True).select_option("CANCELLED")
    expect(page.get_by_text("Nenhum agendamento encontrado",exact=True)).to_be_visible()
    page.get_by_role("button",name="Limpar filtros").first.click()
    expect(page.locator(".timeline-item")).to_have_count(3)
    page.get_by_label("Buscar serviço ou profissional").fill("escova")
    expect(page.locator(".timeline-item")).to_have_count(1)
    failure=True
    page.get_by_role("button",name="Atualizar").click()
    expect(page.get_by_role("alert")).to_contain_text("Não foi possível carregar")
    expect(page.locator(".timeline-item")).to_have_count(0)
    failure=False
    page.get_by_role("button",name="Tentar novamente").click()
    expect(page.locator(".timeline-item")).to_have_count(1)
    page.reload()
    expect(page.locator(".timeline-item")).to_have_count(3)
    mobile_check()
    page.go_back()
    expect(page).to_have_url(BASE+"/customer/appointments")
    page.go_forward()
    expect(page).to_have_url(BASE+"/customer/history")
    page.goto(BASE+"/manager/operations")
    expect(page).to_have_url(BASE+"/customer/appointments")
    page.get_by_role("button",name="Sair").click()
    expect(page).to_have_url(BASE+"/")
    login("PROFESSIONAL")
    expect(page).to_have_url(BASE+"/professional/dashboard")
    expect(page.get_by_role("heading",name="Minha Agenda")).to_be_visible()
    page.get_by_role("link",name="Calendário semanal").click()
    expect(page).to_have_url(BASE+"/professional/calendar")
    expect(page.locator(".day-column")).to_have_count(7)
    expect(page.locator(".calendar-event").first).to_be_visible()
    page.get_by_role("button",name="Semana anterior").click()
    expect(page.get_by_text("Nenhum agendamento encontrado",exact=True)).to_be_visible()
    page.get_by_role("button",name="Hoje").click()
    expect(page.locator(".day-column")).to_have_count(7)
    mobile_check()
    page.reload()
    expect(page.locator(".day-column")).to_have_count(7)
    expect(page.get_by_role("link",name="Meus horários")).to_have_count(0)
    page.get_by_role("button",name="Sair").click()
    login("MANAGER")
    expect(page).to_have_url(BASE+"/manager/dashboard")
    expect(page.get_by_role("heading",name="Painel de Gestão")).to_be_visible()
    expect(page.get_by_role("button",name="Criar usuário")).to_have_count(0)
    page.get_by_role("link",name="Visão operacional").click()
    expect(page).to_have_url(BASE+"/manager/operations")
    expect(page.locator(".metric")).to_have_count(4)
    expect(page.get_by_role("heading",name="Volume por serviço")).to_be_visible()
    page.get_by_label("Status",exact=True).select_option("CANCELLED")
    expect(page.locator(".timeline-item")).to_have_count(1)
    expect(page.locator(".metric").filter(has_text="Cancelado").locator("strong")).to_have_text("1")
    page.get_by_role("button",name="Limpar filtros").click()
    mobile_check()
    page.reload()
    expect(page.locator(".metric")).to_have_count(4)
    if os.getenv("SCREENSHOT_DIR"):
        page.screenshot(path=os.path.join(os.environ["SCREENSHOT_DIR"],"operations.png"),full_page=True)
    assert all(method in ("GET","POST") for _,method,_,_ in requests), requests
    assert all(path=="/auth/login" for _,method,path,_ in requests if method=="POST"), requests
    assert any(role=="PROFESSIONAL" and path=="/appointments" and "startDate=" in query for role,_,path,query in requests)
    assert any(role=="MANAGER" and path=="/appointments" and "endDate=" in query for role,_,path,query in requests)
    assert not errors,errors
    browser.close()
print("Browser: blocked unauthenticated/incorrect roles; 3 demo login flows; original booking selection; history filters, failure/retry, refresh/history; weekly navigation; manager metrics/filter; mobile; scoped local-only reads: OK")

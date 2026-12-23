import { PublicDemoWriteGuard } from './public-demo-write.guard';

describe('PublicDemoWriteGuard', () => {
  const previous = process.env.PUBLIC_DEMO_MODE;
  afterEach(() => {
    if (previous === undefined) delete process.env.PUBLIC_DEMO_MODE;
    else process.env.PUBLIC_DEMO_MODE = previous;
  });

  it('blocks upload actions in a public demonstration', () => {
    process.env.PUBLIC_DEMO_MODE = 'true';
    expect(() => new PublicDemoWriteGuard().canActivate()).toThrow('File imports are disabled');
  });

  it('retains original functionality locally', () => {
    process.env.PUBLIC_DEMO_MODE = 'false';
    expect(new PublicDemoWriteGuard().canActivate()).toBe(true);
  });
});

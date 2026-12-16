import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { provideNonceCsp } from './providers/nonce-csp/nonce-csp.provider';

const serverConfig: ApplicationConfig = {
  providers: [provideServerRendering(withRoutes(serverRoutes)), provideNonceCsp()],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);

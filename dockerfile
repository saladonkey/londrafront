FROM node:22 AS build
WORKDIR /home/node/app

COPY package*.json ./

RUN npm ci --progress=false --no-audit --ignore-scripts --legacy-peer-deps

COPY . .

RUN npm run build

FROM node:22 AS app
WORKDIR /home/node/app

RUN npm i sharp@0.34.1 --legacy-peer-deps

ENV TZ=America/La_Paz
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

COPY --chown=node:node ./public ./public
COPY --chown=node:node ./package.json ./package.json
COPY --from=build --chown=node:node /home/node/app/node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs  ./public/

COPY --chown=node:node ./next.config.js ./next.config.js
COPY --chown=node:node ./next-env.d.ts ./next-env.d.ts

COPY --from=build --chown=node:node /home/node/app/.next/standalone ./
COPY --from=build --chown=node:node /home/node/app/.next/static ./.next/static

ARG CI_COMMIT_SHORT_SHA
ARG CI_COMMIT_MESSAGE
ARG CI_COMMIT_REF_NAME
ENV CI_COMMIT_SHORT_SHA=${CI_COMMIT_SHORT_SHA} \
    CI_COMMIT_MESSAGE=${CI_COMMIT_MESSAGE} \
    CI_COMMIT_REF_NAME=${CI_COMMIT_REF_NAME}

RUN chown -R node:node /home/node/app
USER node
EXPOSE 3000

CMD ["node", "server.js"]

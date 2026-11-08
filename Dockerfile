FROM node:26-slim AS manifests
WORKDIR /app
COPY . .
RUN find . -type f ! -name package.json ! -name package-lock.json ! -name .npmrc -delete

FROM node:26-slim AS build
WORKDIR /app
COPY --from=manifests /app .
RUN npm ci
COPY . .
RUN npm run build
RUN for app in apps/*; do mkdir -p /out/$app && cp -r $app/build /out/$app/; done

FROM node:26-slim
WORKDIR /app
ENV NODE_ENV=production
ENV TZ=Europe/Amsterdam
ENV HOST=0.0.0.0
ENV PORT=4000
ENV PROTOCOL_HEADER=x-forwarded-proto
ENV HOST_HEADER=x-forwarded-host
ENV IMAGE_CACHE_DIR=/data/images
ENV APP=gemeentle
COPY --from=build /out/apps apps
RUN mkdir -p /data
VOLUME ["/data"]
EXPOSE 4000
CMD ["sh", "-c", "exec node apps/$APP/build"]

FROM node:24

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 8000

RUN npm run test

CMD ["sh", "-c", "npm run migrate && npm run createAdmin && npm run start"]

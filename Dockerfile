# FROM node:16
# WORKDIR /front
# COPY . .
# # 권한 문제 해결을 위해 파일 권한 수정
# RUN chmod -R 755 /front

# # Git 설치 (필요한 경우)
# RUN apt-get update && apt-get install -y git

# RUN npm install
# # react-scripts 문제 해결을 위한 설치
# RUN npm install react-scripts --save

# RUN npm run build
# EXPOSE 3000
# CMD ["npm", "start"]




# Node.js 이미지 사용
FROM node:16

# Git 설치
RUN apt-get update && apt-get install -y git

# CMD ['git', '--version']

# 작업 디렉토리 설정
WORKDIR /wearlyreact

# package.json과 package-lock.json 복사
COPY package*.json ./

# npm install 실행
RUN npm install

RUN npm install react-scripts --save

COPY . .

# 실행 권한 문제 해결
# RUN chmod -R 777 ./node_modules
RUN chmod -R 755 ./node_modules
RUN chmod +x ./node_modules/.bin/react-scripts

# 빌드 실행
# RUN chmod +x ./node_modules/.bin/react-scripts
RUN npm run build

####
RUN chmod -R 777 /usr/local/bin/npm

EXPOSE 3000

# 일반 사용자 추가 및 권한 설정
RUN useradd -m appuser
USER appuser

# 애플리케이션 시작 명령어
CMD ["npm", "start"]


# # 실행 권한 문제 해결
# RUN chmod -R 777 /wearlyreact/node_modules


# # 빌드 실행
# RUN chmod +x /wearlyreact/node_modules/.bin/react-scripts && npm run build
# # RUN chmod +x /wearlyreact/node_modules/.bin/react-scripts

# # 나머지 파일 복사
# COPY . .

# # RUN sudo npm run build
# # RUN chmod +x npm run build
# # RUN npm run build

# RUN sudo chmod -R 777 /usr/local/bin/npm

# # 빌드된 파일 서비스 포트 노출
# EXPOSE 3000

# # 애플리케이션 시작 명령어
# CMD ["npm", "start"]

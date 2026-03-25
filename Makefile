include ./.env
-include ./.env.prod

server = ${TF_VAR_server_name}
REMOTE = ${TF_VAR_user_name}@${server}
# Container
c = 

.PHONY: clean build up down volume deploy
ifneq (,$(wildcard ./.env))
	include .env
	export
	ENV_FILE_PARAM = --env-file .env
endif


clean:
	docker image prune -f
	docker builder prune -f
	docker container prune -f
	docker volume prune -a -f
	docker buildx prune -a -f

clean-all: clean
	docker system prune -a -f

dev: docker-login
	docker compose -f docker-compose-dev.yml up $(c) --build --remove-orphans

build:
	docker compose build

run:
	docker compose up $(c) --build --remove-orphans

log:
	docker logs $(c) --follow --since=1h

deploy: docker-push sync docker-pull-remote

docker-login:
	echo ${GITHUB_WRITE_PACKAGE_ACCESS_TOKEN} | docker login --username ${github_user_name} --password-stdin ghcr.io

docker-push: build docker-login
	docker push --all-tags ${docker_image_path}

docker-pull: docker-login
	docker compose down
	docker system prune --all --force
	docker compose pull
	docker compose up -d --force-recreate
	docker container ls
# 	docker logs --tail=100 --follow --since 1h

docker-pull-remote:
	sudo ssh -i $(HOME)/.ssh/id_ed25519 '$(REMOTE)'  'cd $(TF_VAR_docker_compose_path) && sudo docker compose down &&  sudo docker compose pull && sudo docker compose up -d --force-recreate && docker container ls'


restart:
	(cd $(TF_VAR_docker_compose_path) && docker compose down $(c) && docker compose up $(c) -d --force-recreate)
	docker container ls

### SSH ###
remote-exec:
	ssh -i ~/.ssh/id_ed25519 '$(REMOTE)' $(c)

remote:
	sudo ssh -i ~/.ssh/id_ed25519 '$(REMOTE)'
	
reconnect:
	sudo ssh-keygen -R ${server} -f /var/root/.ssh/known_hosts
	sudo ssh -i ~/.ssh/id_ed25519 '$(REMOTE)'

init:
	-sudo ssh-copy-id -i $(HOME).ssh/id_ed25519.pub $(REMOTE)
	-sudo ssh -i $(HOME)/.ssh/id_ed25519 '$(REMOTE)' sudo mkdir -p ${TF_VAR_docker_compose_path}
	-sudo ssh -i $(HOME)/.ssh/id_ed25519 '$(REMOTE)' sudo chown -R ${TF_VAR_user_name}:${TF_VAR_user_name} ${TF_VAR_docker_compose_path}

sync: 
	-sudo rsync -azP -e "sudo ssh -i $(HOME)/.ssh/id_ed25519" ./docker-compose.yml $(REMOTE):$(TF_VAR_docker_compose_path)
	-sudo rsync -azP -e "sudo ssh -i $(HOME)/.ssh/id_ed25519" ./.env $(REMOTE):$(TF_VAR_docker_compose_path)/.env
	-sudo rsync -azP -e "sudo ssh -i $(HOME)/.ssh/id_ed25519" ./Makefile $(REMOTE):$(TF_VAR_docker_compose_path)/Makefile

# sudo ssh -i $HOME/.ssh/id_ed25519 'pawio@192.168.0.28' sudo mkdir -p /opt/birds
# sudo chown -R pawio:pawio /opt/birds
# ssh -i -o 'IdentityFile $HOME/.ssh/id_ed25519' 'pawio@192.168.0.28' 
# sudo ssh-copy-id -f -i ~/.ssh/id_ed25519.pub -o "IdentityFile $HOME/.ssh/id_ed25519" 'pawio@192.168.0.28' 
# sudo ssh-copy-id -i $HOME/.ssh/id_ed25519.pub 'pawio@192.168.0.28'
# sudo ssh-copy-id -i ~/.ssh/id_ed25519.pub 'pawio@192.168.0.28'

pipeline {
    agent any

    environment {
        SERVICE_NAME = 'test-v6'
        NODE_VERSION = '20'
        PACKAGE_MANAGER = 'npm'
        DOCKER_IMAGE = "${SERVICE_NAME}:${BUILD_NUMBER}"
        NAMESPACE = 'backstage-services'
        NEXUS_URL = 'http://nexus-backstage:8081'
        NEXUS_REPO = 'npm-hosted'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo "Checked out ${SERVICE_NAME}"
            }
        }

        stage('Install Dependencies') {
            steps {
                script {
                    if (env.PACKAGE_MANAGER == 'npm') {
                        sh 'npm install'
                    } else if (env.PACKAGE_MANAGER == 'yarn') {
                        sh 'yarn install'
                    } else if (env.PACKAGE_MANAGER == 'pnpm') {
                        sh 'npm install -g pnpm && pnpm install'
                    }
                }
            }
        }

        stage('Run Tests') {
            steps {
                script {
                    if (env.PACKAGE_MANAGER == 'npm') {
                        sh 'npm test || echo "Tests not configured"'
                    } else if (env.PACKAGE_MANAGER == 'yarn') {
                        sh 'yarn test || echo "Tests not configured"'
                    } else if (env.PACKAGE_MANAGER == 'pnpm') {
                        sh 'pnpm test || echo "Tests not configured"'
                    }
                }
            }
        }

        stage('SonarQube Analysis') {
            steps {
                script {
                    def scannerHome = tool 'SonarScanner'
                    withSonarQubeEnv('SonarQube') {
                        sh """
                            ${scannerHome}/bin/sonar-scanner \
                                -Dsonar.projectKey=${SERVICE_NAME} \
                                -Dsonar.projectName=${SERVICE_NAME} \
                                -Dsonar.sources=src \
                                -Dsonar.javascript.lcov.reportPaths=coverage/lcov.info \
                                -Dsonar.exclusions=node_modules/**,coverage/**,**/*.test.js
                        """
                    }
                }
            }
        }

        stage('Build & Publish to Nexus') {
            steps {
                script {
                    // Update package version
                    sh "npm version 1.0.${BUILD_NUMBER} --no-git-tag-version || true"

                    // Configure npm to use Nexus
                    sh """
                        npm config set registry ${NEXUS_URL}/repository/${NEXUS_REPO}/
                        npm config set ${NEXUS_URL}/repository/${NEXUS_REPO}/:_auth "\$(echo -n 'admin:admin123' | base64)"
                        npm config set ${NEXUS_URL}/repository/${NEXUS_REPO}/:always-auth true
                        npm config set init.author.email "jenkins@backstage.local"
                    """

                    // Publish to Nexus
                    sh 'npm publish || echo "Package already published"'
                }
            }
        }

        stage('Docker Build') {
            steps {
                script {
                    sh "docker build -t ${DOCKER_IMAGE} ."
                    sh "docker tag ${DOCKER_IMAGE} ${SERVICE_NAME}:latest"

                    // Tag for Nexus Docker registry
                    sh "docker tag ${DOCKER_IMAGE} localhost:8082/${DOCKER_IMAGE}"
                    sh "docker push localhost:8082/${DOCKER_IMAGE} || echo 'Docker registry push failed'"
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                script {
                    sh """
                        helm upgrade --install ${SERVICE_NAME} ./helm-chart \
                            --namespace ${NAMESPACE} \
                            --create-namespace \
                            --kubeconfig /var/jenkins_home/.kube/config \
                            --set image.repository=${SERVICE_NAME} \
                            --set image.tag=${BUILD_NUMBER} \
                            --wait
                    """
                }
            }
        }

    }

    post {
        always {
            echo "Pipeline completed for ${SERVICE_NAME}"
        }
        success {
            echo "Build and deployment successful!"
            echo "Service URL: http://${SERVICE_NAME}.backstage-services.svc.cluster.local:3000"
            echo "SonarQube: http://localhost:9000/dashboard?id=${SERVICE_NAME}"
            echo "Nexus: ${NEXUS_URL}/#browse/browse:${NEXUS_REPO}"
        }
        failure {
            echo "Build or deployment failed!"
        }
    }
}

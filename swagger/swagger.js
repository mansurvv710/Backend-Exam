const path = require("path");
const swaggerJsDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");
const { limits } = require("../validation/schemas");

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Kutubxona API",
            version: "1.0.0"
        },
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            },
            parameters: {
                Id: {
                    name: "id",
                    in: "path",
                    required: true,
                    schema: { type: "integer" }
                }
            },
            responses: {
                BadRequest: {
                    description: "Noto'g'ri ID yoki so'rov ma'lumotlari"
                },
                Unauthorized: {
                    description: "Avval tizimga kiring"
                },
                Forbidden: {
                    description: "Ruxsat yetarli emas"
                },
                AuthorNotFound: {
                    description: "Muallif topilmadi"
                },
                BookNotFound: {
                    description: "Kitob topilmadi"
                },
                UserNotFound: {
                    description: "Foydalanuvchi topilmadi"
                }
            },
            schemas: {
                AuthorInput: {
                    type: "object",
                    required: ["name"],
                    properties: {
                        name: { type: "string", minLength: limits.name },
                        country: { type: "string", minLength: limits.country, nullable: true },
                        birthYear: {
                            type: "integer",
                            minimum: limits.year,
                            nullable: true
                        }
                    }
                },
                BookInput: {
                    type: "object",
                    required: ["title", "authorId"],
                    properties: {
                        title: { type: "string", minLength: limits.title },
                        genre: { type: "string", minLength: limits.genre, nullable: true },
                        year: {
                            type: "integer",
                            minimum: limits.year,
                            nullable: true
                        },
                        price: { type: "number", minimum: limits.price },
                        authorId: { type: "integer", minimum: 1 }
                    }
                },
                RegisterInput: {
                    type: "object",
                    required: ["name", "email", "password"],
                    properties: {
                        name: { type: "string", minLength: limits.name },
                        email: { type: "string", format: "email" },
                        password: { type: "string", minLength: limits.password }
                    }
                },
                LoginInput: {
                    type: "object",
                    required: ["email", "password"],
                    properties: {
                        email: { type: "string", format: "email" },
                        password: { type: "string" }
                    }
                }
            }
        }
    },
    apis: [path.join(__dirname, "../routes/*.js").replace(/\\/g, "/")]
};

const swaggerSpec = swaggerJsDoc(options);

const setupSwagger = (app) => {
    app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};

module.exports = { setupSwagger };

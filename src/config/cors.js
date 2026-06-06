const getAllowedOrigins = () => {
  const { CORS_ORIGIN } = process.env;

  if (!CORS_ORIGIN || CORS_ORIGIN === '*') {
    return '*';
  }

  return CORS_ORIGIN.split(',').map((origin) => origin.trim());
};

const allowedOrigins = getAllowedOrigins();

const expressCorsOptions = {
  origin: allowedOrigins,
};

const socketCorsOptions = {
  origin: allowedOrigins,
  methods: ['GET', 'POST'],
};

module.exports = {
  expressCorsOptions,
  socketCorsOptions,
};

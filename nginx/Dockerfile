FROM nginx:alpine

# Remove default nginx site config
RUN rm -f /etc/nginx/conf.d/default.conf

# Copy custom config
COPY nginx.conf /etc/nginx/conf.d/default.conf

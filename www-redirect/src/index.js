export default {
  async fetch(request) {
    const url = new URL(request.url);
    const target = new URL(url.pathname + url.search, 'https://barnochata.com/');
    return Response.redirect(target.href, 301);
  },
};

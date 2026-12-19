export const API_URL = "/api/portal";
export type Identity = {
  authenticated:boolean; role:"OWNER"|"MANAGER"|"STAFF"; username:string; email:string;
  csrf:string; pricing:boolean; content:boolean;
};
let csrf = "";
export async function dashboardFetch(url:string, options:RequestInit = {}) {
  const headers = new Headers(options.headers);
  if (options.method && options.method !== "GET") headers.set("X-CSRFToken",csrf);
  const response = await fetch(url.replace(/\/(?=\?|$)/,""), {...options,headers,cache:"no-store",credentials:"same-origin"});
  if (response.status === 403 && !url.endsWith("login")) window.dispatchEvent(new Event("portal-check"));
  return response;
}
export async function portal<T>(path:string, body?:unknown, method=body ? "POST":"GET"):Promise<T> {
  const res = await dashboardFetch(API_URL+"/"+path, {
    method, headers:{"Content-Type":"application/json"}, body:body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(()=>({}));
  if (!res.ok) throw new Error(res.status===429 ? "Too many attempts. Please wait and try again." :
    data.error || (res.status===403 ? "Access denied. Sign in again." : "Could not save or load this information. Check the fields and try again."));
  if (data.csrf) csrf=data.csrf;
  return data;
}

const scopes = 'user.identity';
const REDIRECT_URI = 'https://stupid-ass-sharlot-top8.pages.dev/';
const CLIENT_ID = 69;
const CLIENT_SECRET = "8e1a8efc0d81a30239b408c60ebed4c9d06391060c380ced2c30ac52870c9e79";
const TOKEN_URL = 'https://api.start.gg/oauth/access_token';
const REFRESH_URL = 'https://api.start.gg/oauth/refresh';

const urlParams = new URLSearchParams(window.location.search);
const code = urlParams.get('code');

function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
}

function setCookie(name, value, days) {
    console.log('should set cookie:', name, value, days);
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    if(window.location.hostname.includes('127.0.0.1')){
        document.cookie = `${name}=${value}; expires=${expires}; path=/`;
    }else{
        document.cookie = `${name}=${value}; domain=stupid-ass-sharlot-top8.pages.dev; expires=${expires}; path=/`;
    }
}

async function fetchToken(data) {
    const response = await fetch(`https://test-cors-proxy.stickman391.workers.dev/corsproxy/?apiurl=${TOKEN_URL}`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
    });
    let tokenResponse = await response.json();
    console.log('returned from fetch token:', tokenResponse);
    setCookie('access_token', tokenResponse.access_token, tokenResponse.expires_in / 86400);
    setCookie('refresh_token', tokenResponse.refresh_token, 30); // Assuming refresh token is valid for 30 days
    setCookie('expires_in', Date.now() + tokenResponse.expires_in * 1000, tokenResponse.expires_in / 86400);
    return tokenResponse;
}

//request a fresh access token given a refresh token.
async function refreshAccessToken(refreshToken) {
    console.log()
    const data = {
        'client_id': CLIENT_ID,
        'client_secret': CLIENT_SECRET,
        'grant_type': 'refresh_token',
        'refresh_token': refreshToken,
        'redirect_uri': REDIRECT_URI,
        'scope': scopes
    };
    return fetchToken(data);
}

//request a fresh access token.
async function requestAccessToken() {
    console.log('requestAccessToken');
    const data = {
        'client_id': CLIENT_ID,
        'client_secret': CLIENT_SECRET,
        'grant_type': 'authorization_code',
        'code': code,
        'redirect_uri': REDIRECT_URI,
        'scope': scopes
    };
    const tokenResponse = fetchToken(data);
    console.log('requestAccessToken fetch token response:', tokenResponse);
	if (tokenResponse.access_token == undefined) {
		console.error(tokenResponse);
		return;
	}
    // setCookie('access_token', tokenResponse.access_token, tokenResponse.expires_in / 86400);
    // setCookie('refresh_token', tokenResponse.refresh_token, 30); // Assuming refresh token is valid for 30 days
    // setCookie('expires_in', Date.now() + tokenResponse.expires_in * 1000, tokenResponse.expires_in / 86400);
    return tokenResponse.access_token;
}




// ok main funciton regardless of anything should return a access token.
// logic for if getting access token or refreshing is in here.

async function getAccessToken() {
    console.log('getting access token');

    let accessToken = (getCookie('access_token') == 'undefined' || !getCookie('access_token')) ? null  : getCookie('access_token');
    const refreshToken = getCookie('refresh_token');
    const expiresIn = getCookie('expires_in');
    console.log('from cookies: ');
    console.log({accessToken, refreshToken, expiresIn});
    console.log('code(from url):', code);

    if (!accessToken && !code) {
        console.log('no token, no code: start again.');
        window.location.href = `https://start.gg/oauth/authorize?response_type=code&client_id=${CLIENT_ID}&scope=${scopes}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}`;
    } else if (accessToken && Date.now() > expiresIn) {
        const tokenResponse = refreshAccessToken(refreshToken);
        accessToken = tokenResponse.access_token;
        // setCookie('access_token', accessToken, tokenResponse.expires_in / 86400);
        // setCookie('expires_in', Date.now() + tokenResponse.expires_in * 1000, tokenResponse.expires_in / 86400);
    } else if (!accessToken && code) {        
        accessToken = await requestAccessToken();
    }
    console.log('returning');

    return accessToken;
}
var accessToken;
(async () => {
	accessToken = await getAccessToken();
    console.log('access token in oauth.js async go:', accessToken);
    // oh im dumb. local storage cookies arn't the one for this mess.ok.
})();


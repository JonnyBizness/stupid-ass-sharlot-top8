console.log('loaded jb stuffs');
const tournamentQuery = `
    query GetAttendeesWithCustomFields($slug: String!) {
    tournament(slug: $slug) {
        id
        name
        attendees(query: { perPage: 200 }) {
        nodes {
            id
            gamerTag
            user {
            id
            slug
            }
            customFields {
            fieldName
            value
            }
        }
        }
    }
}`

const doJBstuff = () => {
    console.log('doing jb stuff');
    // eventData('https://www.start.gg/tournament/wellington-fighting-games-meet-up-01-06-2025').then(data => {
    //     console.log(data); 
    // });

    tournamentData('wellington-fighting-games-meet-up-01-06-2025').then(data => {
        console.log(data); 
    });
}


const tournamentData = async (slug) => {
    let accessToken = await getAccessToken();
    console.log('looking for :', slug);
    console.log('auth using: ', accessToken);
	let response = await fetch("https://api.start.gg/gql/alpha", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"Authorization": `Bearer ${accessToken}`,
			Accept: "application/json",
		},
		body: JSON.stringify({
			query: tournamentQuery,
			variables: { slug: `${slug}` },
		}),
	});
	let data = await response.json()
	console.log({data});
	return data;
}



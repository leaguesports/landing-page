import type { CatalogEvent } from "../../lib/attend-events/types.ts";

/**
 * Spectator and participation events with a public South African date.
 * Facts were checked against the organiser pages named on each event
 * on 29 December 2026. Prices and session times can move — the official
 * link is the source of truth.
 */
export const CATALOG_EVENTS: readonly CatalogEvent[] = [
  {
    slug: "2027-new-year-test-newlands",
    title: "New Year's Test: South Africa vs England",
    lane: "attend",
    sportSlug: "cricket",
    sportName: "Cricket",
    place: "Newlands, Cape Town",
    cityLabel: "Cape Town",
    cityCodes: ["cpt"],
    venueName: "Newlands Cricket Ground",
    venueDetail: "Campground Road, Newlands, Cape Town",
    startsOn: "2027-01-03",
    endsOn: "2027-01-07",
    startsAt: "2027-01-03T08:30:00.000Z",
    endsAt: "2027-01-07T16:00:00.000Z",
    summary:
      "Five days of Test cricket at Newlands, the third Test of South Africa's home series against England.",
    whyGo:
      "Cricket South Africa set this as the New Year's Test: South Africa against England, 3 to 7 January 2027, with play starting at 10:30. It is the last Test of the home summer, after the Wanderers and the Boxing Day Test in Centurion. A Test at Newlands is a full day out — morning session, lunch, afternoon session — and the ground sits under the mountain in the southern suburbs, so the day is as much about being at the cricket as about a single session.",
    expect: [
      "Play is scheduled across five days, 3 to 7 January, starting at 10:30 each day.",
      "This is the third Test of the series. The first Test was at the Wanderers and the second at SuperSport Park.",
      "Day five tickets, if the match goes that far, are handled separately by Cricket South Africa.",
    ],
    experience: [
      "Pick the day that suits you. Each day is its own ticket, so a single session day is enough if you cannot do the full Test.",
      "Arrive for the 10:30 start if you want the first hour. Gates and bag checks take time on a full Newlands day.",
      "Buy only through Cricket South Africa or the stadium ticket office. The board has warned against unauthorised resale.",
    ],
    logistics: [
      {
        heading: "Getting there",
        body: "The ground is on Campground Road in Newlands. Plan the trip around match-day traffic in the southern suburbs, and check the organiser for the gate you should use.",
      },
      {
        heading: "Tickets",
        body: "Tickets are sold by Cricket South Africa. Extra general-access tickets for days one to four were released at the Newlands ticket office in December 2026, on a first-come basis, with a limit of four tickets per person per day.",
      },
    ],
    costs: [
      {
        label: "Day tickets",
        price: "Sold by Cricket South Africa; prices vary by day and stand",
      },
    ],
    faqs: [
      {
        question: "When does the New Year's Test start?",
        answer:
          "The third Test between South Africa and England is scheduled from Sunday 3 January to Thursday 7 January 2027 at Newlands, with play starting at 10:30.",
      },
      {
        question: "Can I go for one day only?",
        answer:
          "Yes. Test tickets are sold by the day, so you can attend a single day without buying the full five-day match.",
      },
      {
        question: "Where do I buy tickets?",
        answer:
          "Use Cricket South Africa's official ticket channel or the stadium ticket office. Do not buy from unauthorised resellers.",
      },
    ],
    officialUrl:
      "https://cricket.co.za/csa-announces-unmissable-2026-27-home-season-for-the-proteas-men/",
    officialLabel: "Cricket South Africa",
    ticketUrl: "https://tickets.cricket.co.za/",
    ticketLabel: "CSA tickets",
    lastChecked: "2026-12-29",
    seoTitle: "New Year's Test 2027 at Newlands: dates and how to attend",
    seoDescription:
      "South Africa vs England, 3–7 January 2027 at Newlands, Cape Town. Test start time, tickets, and what a day at the ground involves.",
  },
  {
    slug: "2027-michelin-24h-kyalami",
    title: "Michelin 24H Kyalami",
    lane: "attend",
    sportSlug: "motorsport",
    sportName: "Motorsport",
    place: "Kyalami, Midrand",
    cityLabel: "Johannesburg",
    cityCodes: ["jhb"],
    venueName: "Kyalami Grand Prix Circuit",
    venueDetail: "Corner of the R55 and Allandale Road, Kyalami, Midrand",
    startsOn: "2027-01-08",
    endsOn: "2027-01-10",
    startsAt: "2027-01-08T07:00:00.000Z",
    endsAt: "2027-01-10T13:00:00.000Z",
    summary:
      "South Africa's first international 24-hour race: GT and touring cars at Kyalami from Friday practice through a Saturday 13:00 start.",
    whyGo:
      "The Michelin 24H Series comes to Kyalami on 8 to 10 January 2027 for the circuit's first international 24-hour race. The race itself starts at 13:00 on Saturday 9 January and finishes at 13:00 on Sunday. Friday is practice, qualifying, a pit walk, and night practice, so the weekend is a three-day visit if you want the build-up as well as the race. The circuit is in Midrand, between Johannesburg and Pretoria, on a 4.522 km anticlockwise lap.",
    expect: [
      "Friday 8 January: free practice from 10:30, a pit walk and signature session from 17:15 to 18:00, and night practice from 19:30 to 21:00.",
      "Saturday 9 January: driver parade from 10:45, start grid from 12:00, and the race start at 13:00.",
      "Sunday 10 January: the race finishes at 13:00, with the podium ceremony in the Fan Village from 13:00 to 14:00.",
      "Saturday and Sunday Village tickets keep the site open overnight, so the night stint is part of the same ticket.",
    ],
    experience: [
      "A Village Saturday and Sunday ticket is the straightforward way to see the full 24 hours from the Fan Village and general spectator areas.",
      "A Village Weekend ticket adds Friday. Grandstand tickets add a seat and are sold separately, with limited availability.",
      "The Friday pit walk and Saturday grid walk are add-ons for eligible tickets, subject to availability. VIP Paddock Hospitality Saturday and weekend passes include the Saturday grid walk.",
      "The official ticket shop listed Saturday entertainment with Nasty C, Young Stunna, and Cassper Nyovest alongside the racing.",
    ],
    logistics: [
      {
        heading: "Getting there",
        body: "Kyalami Grand Prix Circuit is at the corner of the R55 and Allandale Road in Kyalami, Midrand. Friday Village gates open at 09:00.",
      },
      {
        heading: "Tickets and entry",
        body: "Tickets are sold on the official Howler shop. Children under 12 get in free with an adult on Village tickets. Grandstand, hospitality, and add-on tickets are full price at any age.",
      },
      {
        heading: "Camping",
        body: "Camping tickets cover up to four people and include general admission for the days on that ticket. The campsite allows gazebos and own food and drink. Braais and gas braais are not allowed.",
      },
    ],
    costs: [
      { label: "Village Friday", price: "R250" },
      { label: "Grandstand Friday", price: "R375" },
      { label: "Village Saturday and Sunday", price: "R480" },
      { label: "Village Sunday", price: "R400" },
      { label: "Village Weekend", price: "R630" },
      { label: "Camp, Saturday night", price: "R3,600 for up to four people" },
      { label: "Camp, Friday and Saturday nights", price: "R4,200 for up to four people" },
      { label: "VIP Paddock Hospitality, Saturday", price: "R8,625" },
      { label: "VIP Paddock Hospitality, Sunday", price: "R7,199" },
      { label: "VIP Paddock Hospitality, weekend", price: "R13,800" },
      { label: "Children under 12 on Village tickets", price: "Free with an adult" },
    ],
    faqs: [
      {
        question: "When does the 24 hour race at Kyalami start?",
        answer:
          "The Michelin 24H Kyalami starts at 13:00 on Saturday 9 January 2027 and finishes at 13:00 on Sunday 10 January. Friday 8 January is practice, the pit walk, and night practice.",
      },
      {
        question: "Can children go to the 24H Kyalami?",
        answer:
          "Children under 12 get free admission with an adult on Village tickets. Grandstand, hospitality, and add-on tickets must be bought at full price.",
      },
      {
        question: "Does the ticket cover the night?",
        answer:
          "Yes, if you hold a Saturday and Sunday or weekend ticket. The official ticket listing says the site stays open overnight so those ticket holders can stay through to the Sunday finish.",
      },
      {
        question: "Where do I buy tickets?",
        answer:
          "Tickets are sold on the official Howler shop for 24 Hours of Kyalami. Check that shop for current availability before you travel.",
      },
    ],
    officialUrl: "https://www.24hseries.com/races/michelin-24h-kyalami-2027",
    officialLabel: "24H Series",
    ticketUrl: "https://24hkyalami.howler.co.za/events/24-hours-of-kyalami-7697/tickets",
    ticketLabel: "Howler tickets",
    lastChecked: "2026-12-29",
    seoTitle: "Michelin 24H Kyalami 2027: dates, tickets, and how to attend",
    seoDescription:
      "The first international 24-hour race at Kyalami, 8–10 January 2027. Race start, Fan Village tickets, and how the Midrand weekend works.",
  },
  {
    slug: "2027-alfred-dunhill-championship",
    title: "Alfred Dunhill Championship",
    lane: "attend",
    sportSlug: "golf",
    sportName: "Golf",
    place: "Durban Country Club, Durban",
    cityLabel: "Durban",
    cityCodes: ["dbn"],
    venueName: "Durban Country Club",
    venueDetail: "Durban Country Club, Durban",
    startsOn: "2027-02-25",
    endsOn: "2027-02-28",
    startsAt: "2027-02-25T06:00:00.000Z",
    endsAt: "2027-02-28T16:00:00.000Z",
    summary:
      "Four days of Sunshine Tour golf at Durban Country Club, with tickets listed from R150.",
    whyGo:
      "The Alfred Dunhill Championship is at Durban Country Club from 25 to 28 February 2027. The Sunshine Tour lists tickets from R150, including VAT. It is a walking event: you follow groups rather than sit in one seat, and the course sits on the Durban beachfront, so a day ticket is enough if you want one round of the tournament rather than the full week.",
    expect: [
      "Tournament days run from Thursday 25 February to Sunday 28 February 2027.",
      "The Sunshine Tour ticket page lists admission from R150, including VAT.",
      "Play moves around the course, so comfortable shoes matter more than a reserved grandstand seat.",
    ],
    experience: [
      "A single day is a complete visit if you want to see the leaders without committing to all four days.",
      "Weekend days are the ones to pick if you want the final groups. Check the tee sheet closer to the event.",
      "Buy through the Sunshine Tour ticket page so you are on the official allocation.",
    ],
    logistics: [
      {
        heading: "Getting there",
        body: "The championship is at Durban Country Club. Confirm parking and the spectator entrance on the Sunshine Tour ticket page before you go.",
      },
      {
        heading: "Tickets",
        body: "The Sunshine Tour lists tickets from R150, including VAT, and says tickets are on sale.",
      },
    ],
    costs: [{ label: "Spectator tickets", price: "From R150 including VAT" }],
    faqs: [
      {
        question: "When is the Alfred Dunhill Championship in 2027?",
        answer:
          "The Sunshine Tour lists the Alfred Dunhill Championship at Durban Country Club from 25 to 28 February 2027.",
      },
      {
        question: "How much are Dunhill Championship tickets?",
        answer:
          "The official Sunshine Tour ticket page lists tickets from R150, including VAT. Check that page for the current price before you buy.",
      },
      {
        question: "Can I attend just one day of the golf?",
        answer:
          "Yes. These championships are sold as spectator tickets for the event, and a single day on the course is a normal way to watch.",
      },
    ],
    officialUrl: "https://sunshinetour.com/tickets",
    officialLabel: "Sunshine Tour tickets",
    ticketUrl: "https://sunshinetour.com/tickets",
    ticketLabel: "Buy tickets",
    lastChecked: "2026-12-29",
    seoTitle: "Alfred Dunhill Championship 2027: Durban dates and tickets",
    seoDescription:
      "Alfred Dunhill Championship at Durban Country Club, 25–28 February 2027. Spectator tickets from R150 and how a day at the golf works.",
  },
  {
    slug: "2027-investec-south-african-open",
    title: "Investec South African Open",
    lane: "attend",
    sportSlug: "golf",
    sportName: "Golf",
    place: "Stellenbosch Golf Club, Stellenbosch",
    cityLabel: "Stellenbosch",
    cityCodes: ["cpt"],
    venueName: "Stellenbosch Golf Club",
    venueDetail: "Stellenbosch Golf Club, Stellenbosch",
    startsOn: "2027-03-04",
    endsOn: "2027-03-07",
    startsAt: "2027-03-04T06:00:00.000Z",
    endsAt: "2027-03-07T16:00:00.000Z",
    summary:
      "The 116th South African Open returns to Stellenbosch Golf Club, 4 to 7 March 2027, with tickets listed from R200.",
    whyGo:
      "The Investec South African Open is back at Stellenbosch Golf Club from 4 to 7 March 2027. The Sunshine Tour calls this the 116th championship and lists tickets from R200, including VAT. Stellenbosch is an easy day trip from Cape Town, and the Open is a walking tournament: you follow the groups across the course rather than watching from one stand.",
    expect: [
      "Championship days are Thursday 4 March to Sunday 7 March 2027.",
      "The Sunshine Tour ticket page lists admission from R200, including VAT.",
      "The event returns to Stellenbosch Golf Club after the previous year's championship there.",
    ],
    experience: [
      "Come for Sunday if you want the finish. Come earlier in the week if you want quieter fairways and more time with each group.",
      "Stellenbosch is outside Cape Town, so plan the drive or a lift rather than treating it as a city-centre event.",
      "Buy on the Sunshine Tour ticket page and recheck the price before you travel.",
    ],
    logistics: [
      {
        heading: "Getting there",
        body: "The Open is at Stellenbosch Golf Club in Stellenbosch. Confirm spectator parking and the entrance with the Sunshine Tour before the day.",
      },
      {
        heading: "Tickets",
        body: "The Sunshine Tour lists tickets from R200, including VAT.",
      },
    ],
    costs: [{ label: "Spectator tickets", price: "From R200 including VAT" }],
    faqs: [
      {
        question: "When is the South African Open in 2027?",
        answer:
          "The Sunshine Tour lists the 116th Investec South African Open at Stellenbosch Golf Club from 4 to 7 March 2027.",
      },
      {
        question: "How much are South African Open tickets?",
        answer:
          "The official ticket page lists tickets from R200, including VAT. Recheck that page before you buy.",
      },
      {
        question: "Is the South African Open in Cape Town?",
        answer:
          "The 2027 championship is at Stellenbosch Golf Club in Stellenbosch, in the Cape Winelands, not at a Cape Town city course.",
      },
    ],
    officialUrl: "https://sunshinetour.com/tickets",
    officialLabel: "Sunshine Tour tickets",
    ticketUrl: "https://sunshinetour.com/tickets",
    ticketLabel: "Buy tickets",
    lastChecked: "2026-12-29",
    seoTitle: "Investec South African Open 2027: Stellenbosch dates and tickets",
    seoDescription:
      "The 116th Investec South African Open at Stellenbosch Golf Club, 4–7 March 2027. Spectator tickets from R200 and how to plan the day.",
  },
  {
    slug: "2027-joburg-open",
    title: "Joburg Open",
    lane: "attend",
    sportSlug: "golf",
    sportName: "Golf",
    place: "Randpark Golf Club, Johannesburg",
    cityLabel: "Johannesburg",
    cityCodes: ["jhb"],
    venueName: "Randpark Golf Club",
    venueDetail: "Firethorn course, Randpark Golf Club, Johannesburg",
    startsOn: "2027-03-11",
    endsOn: "2027-03-14",
    startsAt: "2027-03-11T06:00:00.000Z",
    endsAt: "2027-03-14T16:00:00.000Z",
    summary:
      "Sunshine Tour and DP World Tour golf on Randpark's Firethorn course, 11 to 14 March 2027, tickets from R150.",
    whyGo:
      "The Joburg Open returns from 11 to 14 March 2027 at Randpark Golf Club. The Sunshine Tour says the 2027 event moves to Firethorn, Randpark's championship course, and lists tickets from R150, including VAT. It is co-sanctioned with the DP World Tour, so the field is a mix of local and international players, and a day ticket lets you walk the course with the groups.",
    expect: [
      "Tournament days run from Thursday 11 March to Sunday 14 March 2027.",
      "The Sunshine Tour says the 2027 Joburg Open is played on Firethorn at Randpark Golf Club.",
      "Tickets are listed from R150, including VAT.",
    ],
    experience: [
      "Pick Sunday for the final round, or a weekday if you want more room on the fairways.",
      "This is a walking ticket. Wear shoes you can spend a few hours in.",
      "Buy through the Sunshine Tour ticket page.",
    ],
    logistics: [
      {
        heading: "Getting there",
        body: "The Joburg Open is at Randpark Golf Club in Johannesburg, on the Firethorn course. Confirm spectator parking with the Sunshine Tour before you travel.",
      },
      {
        heading: "Tickets",
        body: "The Sunshine Tour lists tickets from R150, including VAT.",
      },
    ],
    costs: [{ label: "Spectator tickets", price: "From R150 including VAT" }],
    faqs: [
      {
        question: "When is the Joburg Open in 2027?",
        answer:
          "The Sunshine Tour lists the Joburg Open at Randpark Golf Club from 11 to 14 March 2027.",
      },
      {
        question: "Which Randpark course hosts the Joburg Open?",
        answer:
          "The Sunshine Tour says the 2027 Joburg Open moves to Firethorn, Randpark's championship course.",
      },
      {
        question: "How much are Joburg Open tickets?",
        answer:
          "The official ticket page lists tickets from R150, including VAT. Recheck that page before you buy.",
      },
    ],
    officialUrl: "https://sunshinetour.com/tickets",
    officialLabel: "Sunshine Tour tickets",
    ticketUrl: "https://sunshinetour.com/tickets",
    ticketLabel: "Buy tickets",
    lastChecked: "2026-12-29",
    seoTitle: "Joburg Open 2027: Randpark dates and tickets",
    seoDescription:
      "Joburg Open at Randpark's Firethorn course, 11–14 March 2027. Spectator tickets from R150 and what a day at the golf involves.",
  },
  {
    slug: "2027-dusi-canoe-marathon",
    title: "Dusi Canoe Marathon",
    lane: "enter",
    sportSlug: "canoeing",
    sportName: "Canoeing",
    place: "Pietermaritzburg to Durban",
    cityLabel: "Durban",
    cityCodes: ["dbn"],
    venueName: "uMsunduzi and uMngeni rivers",
    venueDetail: "Start at Bishopstowe, Pietermaritzburg; finish in Durban",
    startsOn: "2027-02-18",
    endsOn: "2027-02-20",
    startsAt: "2027-02-18T05:00:00.000Z",
    endsAt: "2027-02-20T12:00:00.000Z",
    summary:
      "The 76th Dusi, a three-day K1 river race from Pietermaritzburg to Durban, 18 to 20 February 2027.",
    whyGo:
      "The Dusi Canoe Marathon runs from 18 to 20 February 2027. Organisers have confirmed it as the 76th edition and a K1 year, so the main race is individual paddlers. The course runs from Bishopstowe near Pietermaritzburg to Durban over three days. This is an event you enter, not a stadium ticket: paddlers register, and supporters follow the river, the portages, and the finish.",
    expect: [
      "Race days are Thursday 18, Friday 19, and Saturday 20 February 2027.",
      "2027 is a K1 year. Organisers also encourage K2 entries, especially for novices.",
      "Registration is listed for Wednesday 17 February, and prizegiving is scheduled for about 14:00 on Saturday 20 February.",
    ],
    experience: [
      "Enter on the official Dusi site if you are paddling. Check the current rules for boat class, seeding, and registration.",
      "If you are supporting, pick one day and one public viewing point rather than trying to follow every portage.",
      "River conditions change with rain. Recheck the organiser notices in the week of the race.",
    ],
    logistics: [
      {
        heading: "Entering",
        body: "Entries are handled by the Dusi organisers. Early-bird timing and fees are published on dusi.co.za and can close before race week.",
      },
      {
        heading: "Supporting",
        body: "The race starts at Bishopstowe Hall in Pietermaritzburg and finishes in Durban. Follow the organiser for public access points; river banks and private land are not open viewing by default.",
      },
    ],
    costs: [
      {
        label: "Paddler entry",
        price: "Set by the organiser; check dusi.co.za for the current fee",
      },
    ],
    faqs: [
      {
        question: "When is the Dusi in 2027?",
        answer:
          "The 76th Dusi Canoe Marathon is scheduled for 18 to 20 February 2027, from Pietermaritzburg to Durban.",
      },
      {
        question: "Is the 2027 Dusi a K1 or K2 race?",
        answer:
          "Organisers have confirmed 2027 as a K1 year. K2 boats are still encouraged to enter, especially novice pairs.",
      },
      {
        question: "Can I watch the Dusi without paddling?",
        answer:
          "Yes. Supporters follow the start, the river sections, and the finish. Use the organiser's access notes, because not every bank is a public viewing point.",
      },
    ],
    officialUrl:
      "https://www.dusi.co.za/dusi-confirms-2027-dates-as-76th-edition-targets-continued-growth/",
    officialLabel: "Dusi Canoe Marathon",
    lastChecked: "2026-12-29",
    seoTitle: "Dusi Canoe Marathon 2027: dates, K1 format, and how to enter",
    seoDescription:
      "The 76th Dusi runs 18–20 February 2027 from Pietermaritzburg to Durban. K1 year, registration, and how supporters can follow the race.",
  },
  {
    slug: "2027-cape-town-cycle-tour",
    title: "Cape Town Cycle Tour",
    lane: "enter",
    sportSlug: "cycling",
    sportName: "Cycling",
    place: "Cape Town and the Cape Peninsula",
    cityLabel: "Cape Town",
    cityCodes: ["cpt"],
    venueName: "Grand Parade start, Cape Town",
    venueDetail: "109 km and 42 km routes on the Cape Peninsula",
    startsOn: "2027-03-14",
    endsOn: "2027-03-14",
    startsAt: "2027-03-14T05:00:00.000Z",
    endsAt: "2027-03-14T15:00:00.000Z",
    summary:
      "The 109 km and 42 km Cape Town Cycle Tour on Sunday 14 March 2027, starting from the Grand Parade.",
    whyGo:
      "The Cape Town Cycle Tour is on Sunday 14 March 2027. The organiser lists both the 109 km route and the 42 km route on that day, starting from the Grand Parade. This is a mass ride you enter. The 109 km route leaves the city, runs down the peninsula, and comes back over Chapman's Peak and Suikerbossie before the finish. Supporters usually pick one climb or the finish rather than trying to see the whole route.",
    expect: [
      "Race day is Sunday 14 March 2027 for both the 109 km and 42 km rides.",
      "The 109 km start is at the Grand Parade. The organiser lists the same start precinct for the 42 km route.",
      "The published 109 km general entry is R995. Pedal Power Association members, African, and international entries are priced separately.",
    ],
    experience: [
      "Enter on the official Cycle Tour site. The 42 km listing said entries were not open yet when checked, so confirm both distances before you plan around a shorter ride.",
      "Riders need a number board, a race number, a timing board, and a helmet. The organiser publishes the full kit list with the rider briefing.",
      "If you are supporting, Chapman's Peak and the finish are the usual spectator points. Roads on the route close for the race.",
    ],
    logistics: [
      {
        heading: "Entering",
        body: "Online entries are on capetowncycletour.com. The 109 km general entry was listed at R995 when checked on 29 December 2026.",
      },
      {
        heading: "On the day",
        body: "The Grand Parade is the start precinct. The finish village does not allow bikes; the organiser points riders to the bike park at Green Point Cricket Club.",
      },
    ],
    costs: [
      { label: "109 km general entry", price: "R995" },
      { label: "109 km Pedal Power Association member", price: "R745" },
      { label: "42 km entry", price: "To be confirmed by the organiser" },
    ],
    faqs: [
      {
        question: "When is the Cape Town Cycle Tour in 2027?",
        answer:
          "The organiser lists the Cape Town Cycle Tour on Sunday 14 March 2027, for both the 109 km and 42 km routes.",
      },
      {
        question: "Where does the Cycle Tour start?",
        answer:
          "The 109 km ride starts at the Grand Parade in Cape Town. The organiser says the 42 km route uses the same start precinct.",
      },
      {
        question: "How much is Cycle Tour entry?",
        answer:
          "The 109 km general entry was listed at R995 when checked. Member, African, and international fees differ, and the 42 km fee was still to be confirmed.",
      },
    ],
    officialUrl: "https://capetowncycletour.com/events/the-cape-town-cycle-tour",
    officialLabel: "Cape Town Cycle Tour",
    ticketUrl: "https://capetowncycletour.com/events/the-cape-town-cycle-tour",
    ticketLabel: "Enter the 109 km",
    lastChecked: "2026-12-29",
    seoTitle: "Cape Town Cycle Tour 2027: date, entry, and the 109 km route",
    seoDescription:
      "Cape Town Cycle Tour on Sunday 14 March 2027. Grand Parade start, 109 km and 42 km routes, and published 109 km entry fees.",
  },
  {
    slug: "2027-absa-cape-epic",
    title: "Absa Cape Epic",
    lane: "enter",
    sportSlug: "cycling",
    sportName: "Cycling",
    place: "Western Cape",
    cityLabel: "Cape Town",
    cityCodes: ["cpt"],
    venueName: "Western Cape stage route",
    venueDetail: "Prologue at Lourensford, Somerset West; finish in Wellington",
    startsOn: "2027-03-21",
    endsOn: "2027-03-28",
    startsAt: "2027-03-21T06:00:00.000Z",
    endsAt: "2027-03-28T15:00:00.000Z",
    summary:
      "Eight days of mountain-bike stage racing in the Western Cape, 21 to 28 March 2027, about 701 km.",
    whyGo:
      "The Absa Cape Epic is scheduled for 21 to 28 March 2027. The organiser lists eight days and about 701 km, ridden as two-person teams. The published 2027 route opens with a prologue at Lourensford Wine Estate in Somerset West and finishes in Wellington. This is an entry event for riders. Supporters follow stage starts, finishes, and the race villages rather than a single stadium.",
    expect: [
      "Race dates are 21 to 28 March 2027. The organiser notes that dates can change.",
      "The event is an eight-day mountain-bike stage race of about 701 km.",
      "The published prologue is at Lourensford Wine Estate on 21 March. The final stage finishes at Imbuko Wines in Wellington on 28 March.",
    ],
    experience: [
      "Riders enter as a two-person team through the official Cape Epic entry process. Charity entries are listed separately.",
      "If you are supporting, pick the prologue, one stage finish, or the final day in Wellington.",
      "Stage venues move during the week. Use the organiser's route page for the day's start and finish.",
    ],
    logistics: [
      {
        heading: "Entering",
        body: "Entry information is on the Cape Epic site. Waiting-list and charity entry notices are published there, and fees are set by the organiser.",
      },
      {
        heading: "Following the race",
        body: "The route changes each year. For 2027 the organiser has published a Somerset West prologue and a Wellington finish. Check the route page before you travel to a stage.",
      },
    ],
    costs: [
      {
        label: "Team entry",
        price: "Set by the organiser; see the Cape Epic entry page",
      },
    ],
    faqs: [
      {
        question: "When is the Absa Cape Epic in 2027?",
        answer:
          "The organiser lists the Absa Cape Epic from 21 to 28 March 2027 in the Western Cape. The site notes that dates are subject to change.",
      },
      {
        question: "How long is the Cape Epic?",
        answer:
          "The 2027 event is listed as eight days and about 701 km, ridden by two-person mountain-bike teams.",
      },
      {
        question: "Where does the 2027 Cape Epic start and finish?",
        answer:
          "The published route starts with a prologue at Lourensford Wine Estate in Somerset West and finishes at Imbuko Wines in Wellington.",
      },
    ],
    officialUrl: "https://www.epic-series.com/races/capeepic",
    officialLabel: "Cape Epic",
    lastChecked: "2026-12-29",
    seoTitle: "Absa Cape Epic 2027: dates, route, and how to enter",
    seoDescription:
      "Absa Cape Epic, 21–28 March 2027 in the Western Cape. Eight days, about 701 km, Somerset West prologue, and Wellington finish.",
  },
  {
    slug: "2027-two-oceans-marathon",
    title: "Two Oceans Marathon",
    lane: "enter",
    sportSlug: "running",
    sportName: "Running",
    place: "Cape Town and the Cape Peninsula",
    cityLabel: "Cape Town",
    cityCodes: ["cpt"],
    venueName: "UCT, Cape Town",
    venueDetail: "Half marathon and ultra finish at UCT; peninsula road routes",
    startsOn: "2027-03-31",
    endsOn: "2027-04-04",
    startsAt: "2027-03-31T05:00:00.000Z",
    endsAt: "2027-04-04T12:00:00.000Z",
    summary:
      "Two Oceans event week, 31 March to 4 April 2027: half marathon on Saturday 3 April and the 56 km ultra on Sunday 4 April.",
    whyGo:
      "The Totalsports Two Oceans Marathon event week runs from 31 March to 4 April 2027. The organiser moved the half marathon to Saturday 3 April and kept the 56 km ultra on Sunday 4 April. Both flagship races finish at UCT. This is an event you enter: licensed South African athletes were listed at R450 for the half and R840 for the ultra. Supporters watch from the peninsula roads and the UCT finish.",
    expect: [
      "Event week runs from Wednesday 31 March to Sunday 4 April 2027, including a night run, friendship run, and trail run before the two main races.",
      "The half marathon is on Saturday 3 April. The ultra marathon is on Sunday 4 April, with the ultra start listed from 5:15.",
      "Capacity for both the half and the ultra was raised to 21,000 runners.",
    ],
    experience: [
      "Enter through the official Two Oceans site. Blue Number Club and ballot dates were published for 2026 and may already have closed by race week.",
      "The ultra starts on Newlands Main Road and finishes at the UCT rugby fields. The half also finishes at UCT.",
      "If you are supporting, pick one spectator point on the peninsula or the UCT finish. Road closures follow the race route.",
    ],
    logistics: [
      {
        heading: "Entering",
        body: "Entries are handled by the Two Oceans Marathon. The published licensed South African fees were R450 for the half marathon and R840 for the ultra. Unlicensed half-marathon runners pay the entry plus a temporary licence.",
      },
      {
        heading: "Supporting",
        body: "Both main races finish at UCT in Cape Town. Confirm spectator access and road closures with the organiser in race week.",
      },
    ],
    costs: [
      { label: "Half marathon, licensed SA athlete", price: "R450" },
      { label: "Ultra marathon, licensed SA athlete", price: "R840" },
      { label: "Night run, 8 km", price: "R320" },
    ],
    faqs: [
      {
        question: "When is the Two Oceans Marathon in 2027?",
        answer:
          "Event week is 31 March to 4 April 2027. The half marathon is on Saturday 3 April and the 56 km ultra is on Sunday 4 April.",
      },
      {
        question: "Where does the Two Oceans finish?",
        answer:
          "The organiser lists the UCT rugby fields as the finish for the half marathon, the ultra, and the trail run.",
      },
      {
        question: "How much is Two Oceans entry?",
        answer:
          "Published licensed South African fees were R450 for the half marathon and R840 for the 56 km ultra. Recheck the organiser before you enter.",
      },
    ],
    officialUrl:
      "https://www.twooceansmarathon.org.za/totalsports-two-oceans-marathon-powered-by-byd-announces-2027-dates-and-increased-entry-capacity/",
    officialLabel: "Two Oceans Marathon",
    lastChecked: "2026-12-29",
    seoTitle: "Two Oceans Marathon 2027: dates, entry, and the UCT finish",
    seoDescription:
      "Two Oceans event week, 31 March–4 April 2027. Half marathon on 3 April, 56 km ultra on 4 April, UCT finish, and published entry fees.",
  },
];

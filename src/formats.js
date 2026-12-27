// Generated from specs/*.json by "npm run build". Do not edit by hand.
export const formats = [
  {
    "id": "google-pmax",
    "platform": "Google Ads",
    "name": "Performance Max text assets",
    "doubleWidth": [
      "cjk"
    ],
    "dynamicText": false,
    "fields": {
      "headlines": {
        "column": "headline",
        "min": 3,
        "max": 15,
        "maxLength": 30,
        "atLeastOneWithin": 15
      },
      "long_headlines": {
        "column": "long_headline",
        "min": 1,
        "max": 5,
        "maxLength": 90
      },
      "descriptions": {
        "column": "description",
        "min": 2,
        "max": 5,
        "maxLength": 90
      },
      "business_name": {
        "column": "business_name",
        "min": 1,
        "max": 1,
        "maxLength": 25
      }
    },
    "rules": [
      "duplicate",
      "phone-number",
      "repeated-punctuation"
    ],
    "sources": [
      {
        "url": "https://support.google.com/google-ads/answer/14528373",
        "covers": "Number and length of every text asset, double-width characters",
        "checkedOn": "2026-12-04",
        "status": "verified"
      },
      {
        "url": "https://support.google.com/adspolicy/answer/6021546",
        "covers": "Editorial rules: phone numbers, punctuation, repeated text",
        "checkedOn": "2026-12-10",
        "status": "verified"
      }
    ]
  },
  {
    "id": "google-rsa",
    "platform": "Google Ads",
    "name": "Responsive search ad",
    "doubleWidth": [
      "cjk"
    ],
    "dynamicText": true,
    "fields": {
      "headlines": {
        "column": "headline",
        "min": 3,
        "max": 15,
        "maxLength": 30
      },
      "descriptions": {
        "column": "description",
        "min": 2,
        "max": 4,
        "maxLength": 90
      },
      "paths": {
        "column": "path",
        "min": 0,
        "max": 2,
        "maxLength": 15
      }
    },
    "rules": [
      "duplicate",
      "phone-number",
      "repeated-punctuation"
    ],
    "sources": [
      {
        "url": "https://support.google.com/google-ads/answer/7684791",
        "covers": "Number of headlines and descriptions, all lengths, double-width characters",
        "checkedOn": "2026-12-26",
        "status": "verified"
      },
      {
        "url": "https://support.google.com/adspolicy/answer/6021546",
        "covers": "Editorial rules: phone numbers, punctuation, repeated text",
        "checkedOn": "2026-12-10",
        "status": "verified"
      }
    ]
  },
  {
    "id": "linkedin-single-image",
    "platform": "LinkedIn",
    "name": "Single image ad",
    "doubleWidth": [],
    "dynamicText": false,
    "fields": {
      "introductory_text": {
        "column": "introductory_text",
        "min": 0,
        "recommendedLength": 150,
        "maxLength": 3000
      },
      "headline": {
        "column": "headline",
        "min": 0,
        "recommendedLength": 70
      }
    },
    "rules": [],
    "sources": [
      {
        "url": "https://www.linkedin.com/help/lms/answer/a426534",
        "covers": "Introductory text: recommended and maximum length",
        "checkedOn": "2026-12-27",
        "status": "verified"
      },
      {
        "url": "https://business.linkedin.com/advertise/ads/sponsored-content/single-image-ads-specs",
        "covers": "Headline: recommended length",
        "checkedOn": "2026-12-27",
        "status": "verified"
      }
    ]
  },
  {
    "id": "linkedin-video",
    "platform": "LinkedIn",
    "name": "Video ad",
    "doubleWidth": [],
    "dynamicText": false,
    "fields": {
      "introductory_text": {
        "column": "introductory_text",
        "min": 0,
        "recommendedLength": 150,
        "maxLength": 3000
      },
      "headline": {
        "column": "headline",
        "min": 0,
        "recommendedLength": 70,
        "maxLength": 200
      }
    },
    "rules": [],
    "sources": [
      {
        "url": "https://www.linkedin.com/help/lms/answer/85306",
        "covers": "Introductory text and headline: recommended and maximum length",
        "checkedOn": "2026-12-27",
        "status": "verified"
      }
    ]
  },
  {
    "id": "meta-feed-image",
    "platform": "Meta",
    "name": "Facebook Feed image ad",
    "doubleWidth": [],
    "dynamicText": false,
    "fields": {
      "primary_text": {
        "column": "primary_text",
        "min": 0,
        "recommendedLength": 150
      },
      "headline": {
        "column": "headline",
        "min": 0,
        "recommendedLength": 27
      }
    },
    "rules": [],
    "sources": [
      {
        "url": "https://www.facebook.com/business/ads-guide/update/image",
        "covers": "Recommended lengths. Meta lists these as recommendations, not hard limits",
        "checkedOn": "2026-12-26",
        "status": "verified"
      }
    ]
  },
  {
    "id": "microsoft-rsa",
    "platform": "Microsoft Advertising",
    "name": "Responsive search ad",
    "doubleWidth": [
      "cjk",
      "emoji"
    ],
    "dynamicText": true,
    "fields": {
      "headlines": {
        "column": "headline",
        "min": 3,
        "max": 15,
        "maxLength": 30,
        "forbidden": [
          "\n"
        ]
      },
      "descriptions": {
        "column": "description",
        "min": 2,
        "max": 4,
        "maxLength": 90,
        "forbidden": [
          "\n"
        ]
      },
      "paths": {
        "column": "path",
        "min": 0,
        "max": 2,
        "maxLength": 15,
        "forbidden": [
          "/",
          "\n"
        ]
      }
    },
    "rules": [
      "duplicate"
    ],
    "sources": [
      {
        "url": "https://learn.microsoft.com/en-us/advertising/campaign-management-service/responsivesearchad",
        "covers": "Number and length of every field, forbidden characters, double-width characters and emoji",
        "checkedOn": "2026-12-26",
        "status": "verified"
      }
    ]
  },
  {
    "id": "tiktok-in-feed",
    "platform": "TikTok",
    "name": "In-feed ad (non-Spark)",
    "doubleWidth": [
      "cjk"
    ],
    "dynamicText": false,
    "ignoreOuterSpaces": true,
    "fields": {
      "caption": {
        "column": "caption",
        "min": 0,
        "recommendedLength": 100,
        "forbidden": [
          "{",
          "}"
        ],
        "unsupported": [
          "@",
          "#"
        ]
      },
      "account_name": {
        "column": "account_name",
        "min": 0,
        "max": 1,
        "maxLength": 20,
        "forbidden": [
          "{",
          "}"
        ],
        "noEmoji": true
      }
    },
    "rules": [],
    "sources": [
      {
        "url": "https://ads.tiktok.com/resources/help/article/tiktok-auction-in-feed-ads",
        "covers": "Account name length, characters that captions do not support",
        "checkedOn": "2026-12-11",
        "status": "verified"
      },
      {
        "url": "https://ads.tiktok.com/resources/help/article/tiktok-reservation-in-feed-ads-reach-frequency",
        "covers": "Non-Spark captions: suggested length (100, or 50 in Chinese, Japanese and Korean) and braces. Account name: emoji and braces. How spaces are counted",
        "checkedOn": "2026-12-26",
        "status": "needs-confirmation"
      }
    ]
  }
];

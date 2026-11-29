export default function playerNames(steamid: string) {
  return [
    {
      $match: {
        "players.info.steam_id": steamid
      }
    },
    {
      $unwind: {
        path: "$players"
      }
    },
    {
      $match: {
        "players.info.steam_id": steamid,
        "players.info.name": { $nin: [null, ""] }
      }
    },
    {
      $group: {
        _id: { $trim: { input: "$players.info.name" } },
        matches: {
          $sum: 1
        },
        firstmatch: {
          $min: "$fecha"
        },
        lastmatch: {
          $max: "$fecha"
        }
      }
    },
    {
      $match: {
        _id: { $ne: "" }
      }
    },
    {
      $sort: {
        lastmatch: -1,
        matches: -1
      }
    }
  ];
}

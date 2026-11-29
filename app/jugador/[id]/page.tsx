import { notFound } from "next/navigation";
import {
  getPlayer,
  getPlayerMatches,
  getPlayerNames,
  getPlayerPositions,
  getPlayerScoredTeams,
  getPlayerTournaments,
  getTournamentPosition,
  getTeamsMap
} from "../../../lib/getFromDB";
import { getSteamInfo } from "../../../lib/getFromSteam";
import PlayerTeams from "../../../utils/PlayerTeams";
import { temporadaActual } from "../../../utils/Utils";
import PlayerCard from "./playerCard";
import PlayerLigas from "./playerLigas";
import PlayerMatches from "./playerMatches";
import PlayerMostScoredTeams from "./playerMostScoredTeams";
import PlayerTeamsTable from "./playerTeams";

export async function generateMetadata(props) {
  const params = await props.params;
  const steamid = decodeURIComponent(params.id);
  const player = await getPlayer(steamid, "all");

  if (!player) notFound();

  return {
    title: `${player.name}`
  };
}

export default async function Jugador(props) {
  const params = await props.params;
  const steamid = decodeURIComponent(params.id);

  const [
    playerMatches,
    steamInfo,
    teamsMostScored,
    player,
    playerNames,
    playerPositions,
    playerTournaments,
    teamsMap
  ] = await Promise.all([
    getPlayerMatches(steamid),
    getSteamInfo([steamid]),
    getPlayerScoredTeams(steamid),
    getPlayer(steamid, "all"),
    getPlayerNames(steamid),
    getPlayerPositions(steamid, temporadaActual()),
    getPlayerTournaments(steamid),
    getTeamsMap()
  ]);

  if (playerMatches.length === 0) notFound();

  if (!steamInfo || steamInfo.length === 0) notFound();

  const playerTeams = PlayerTeams(steamid, playerMatches);

  if (!playerTournaments || playerTournaments.length === 0) notFound();

  for (const tournament of playerTournaments) {
    if (
      /liga|division/i.test(tournament._id) &&
      !/playoff/i.test(tournament._id) &&
      !/grupo/i.test(tournament._id) &&
      !/desempate/i.test(tournament._id) &&
      !/promoción/i.test(tournament._id)
    ) {
      const position = await getTournamentPosition(
        tournament.team,
        tournament._id
      );
      tournament.position = position;
    }
  }

  return (
    <div className="flex flex-col gap-y-4">
      <PlayerCard
        player={player}
        steamInfo={steamInfo[0]}
        playerPositions={playerPositions}
        playerMatches={playerMatches}
        teamsMap={teamsMap}
        nameHistory={playerNames.map(entry => entry.name)}
      />
      <div className="flex flex-wrap justify-center gap-4">
        <div className="max-w-xl grow overflow-x-auto">
          <PlayerTeamsTable teams={playerTeams} teamsMap={teamsMap} />
        </div>
        <div className="max-w-xl grow overflow-x-auto">
          <PlayerLigas
            tournaments={playerTournaments.filter(t => t.position)}
            teamsMap={teamsMap}
          />
        </div>
        <div className="max-w-xl grow overflow-x-auto">
          <PlayerMostScoredTeams teams={teamsMostScored} teamsMap={teamsMap} />
        </div>
      </div>
      <PlayerMatches matches={playerMatches} id={player.steamid} />
    </div>
  );
}

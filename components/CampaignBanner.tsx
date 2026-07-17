import { prisma } from "@/lib/db";

export async function CampaignBanner() {
  const now = new Date();
  const campaign = await prisma.campaign.findFirst({
    where: { active: true, startsAt: { lte: now }, endsAt: { gte: now } },
    orderBy: { createdAt: "desc" },
  });
  if (!campaign) return null;

  return (
    <div className="bg-gradient-to-r from-red-700 via-red-600 to-amber-600 px-4 py-2.5 text-center text-sm text-white">
      <span className="font-bold">{campaign.title}</span>{" "}
      <span className="opacity-95">{campaign.message}</span>
      {campaign.code && (
        <span className="ml-2 rounded bg-white/20 px-2 py-0.5 font-mono font-bold tracking-wider">
          {campaign.code}
        </span>
      )}
    </div>
  );
}

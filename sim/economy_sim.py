"""2,000-hour progression & economy simulator for Astral Chrono-Conservatory.

Models the 5-layer depth architecture from astral_chrono_conservatory_gdd.md:
  Layer 1 (0-30h):   First Glasshouse (Tier 1 Botanicals + basic upgrades)
  Layer 2 (30-150h): Web-of-Alchemy (Hexad elements, Paradox Residue, Astral Tide)
  Layer 3 (150-500h): Chrono-Chambers (Time-Dilation, Vessel Rewind, Gene Grafting)
  Layer 4 (500-1200h): Astral Circle & Ascension (Philosopher's Shards, Sovereign Aurelia/Noctis)
  Layer 5 (1200-2000h+): Parallel Timelines & If-Then Automation (3 timelines + Sophia)

All numerical parameters are Baseline Tunable Parameters for balance validation.
"""

from __future__ import annotations

import argparse
from dataclasses import dataclass, field
import math
from typing import Dict, List


@dataclass(frozen=True)
class SimConfig:
    """Tunable parameters for a 2,000-hour simulation run."""

    total_hours: int = 2000
    step_hours: float = 0.5
    cost_growth_rate: float = 1.155
    output_exponent_alpha: float = 1.28
    ascension_threshold: float = 4.0e9
    opt_in_rewarded_ads: bool = False
    daily_ad_cap: int = 3
    ad_offline_boost: float = 1.25
    active_recycle_and_build: bool = True

    # Layer unlock essence milestones (tuned for 5-layer pacing across 0-2000h)
    layer2_essence: float = 1.8e5
    layer3_essence: float = 4.5e7
    layer4_essence: float = 4.0e9
    layer5_essence: float = 4.0e13
    sophia_essence: float = 1.5e17


@dataclass
class SimState:
    """Mutable state of the conservatory at a simulation step."""

    hour: float = 0.0
    layer: int = 1
    essence: float = 0.0
    run_essence: float = 0.0
    lifetime_essence: float = 0.0

    furnace_level: int = 1
    botanical_level: int = 1
    chrono_chamber_level: int = 0
    echo_resonance: float = 0.0
    sprite_gen: int = 1
    circle_synergy_level: int = 0
    timeline_count: int = 1
    automation_efficiency: float = 0.0

    paradox_residue: float = 0.0
    temporal_dust: float = 0.0
    philosopher_shards: float = 0.0
    ascensions: int = 0

    aurelia_unlocked: bool = False
    noctis_unlocked: bool = False
    sophia_unlocked: bool = False

    max_stall_hours: float = 0.0
    current_stall_hours: float = 0.0
    milestones: Dict[str, float] = field(default_factory=dict)


def upgrade_cost(base_cost: float, level: int, growth_rate: float) -> float:
    """Exponential upgrade cost: C_0 * r^n."""
    return base_cost * (growth_rate ** max(0, level))


def tide_multiplier(hour: float) -> tuple[float, float]:
    """Return (production_mult, residue_rate) across the 15-minute Astral Tide cycle."""
    # Over 0.5h+ steps a cycle averages Dawn (1.1x, 0.7x), Zenith (1.35x, 1.0x), Eclipse (0.95x, 2.0x).
    phase = (hour * 4.0) % 3.0
    if phase < 1.0:
        return 1.10, 0.70  # Dawn
    if phase < 2.0:
        return 1.35, 1.00  # Zenith
    return 1.05, 1.85  # Eclipse (slightly higher rare-crystal yield in full game)


def compute_synergy_multiplier(state: SimState) -> float:
    """Compute multiplicative layer synergies (Web, Chrono, Circle, Timelines)."""
    mult = 1.0
    if state.layer >= 2:
        # Web-of-Alchemy: botanical + dust synergy
        mult *= 1.0 + 0.12 * math.log1p(state.botanical_level)
        mult *= 1.0 + 0.08 * math.log1p(state.temporal_dust)
    if state.layer >= 3:
        # Time-Dilation Chambers & Vessel Rewind cascading echo
        dilation = 1.0 + 0.45 * state.chrono_chamber_level
        echo_cascades = 1.0 / max(0.20, 1.0 - min(0.80, state.echo_resonance))
        sprite_mult = 1.0 + 0.25 * (state.sprite_gen - 1)
        mult *= dilation * echo_cascades * sprite_mult
    if state.layer >= 4:
        # Astral Circle & Ascension Philosopher's Shards
        circle_mult = (1.38 ** state.circle_synergy_level)
        shard_mult = 1.0 + 0.75 * math.sqrt(state.philosopher_shards)
        mult *= circle_mult * shard_mult
        if state.noctis_unlocked:
            mult *= 2.4  # Cross-pipeline Vessel Rewind link
    if state.layer >= 5:
        # Parallel Timelines compounding + Sophia cross-timeline resonance
        timeline_mult = 2.8 ** max(0, state.timeline_count - 1)
        auto_mult = 1.0 + 1.5 * state.automation_efficiency
        mult *= timeline_mult * auto_mult
        if state.sophia_unlocked:
            mult *= 3.5
    return mult


def compute_residue_factor(state: SimState) -> float:
    """Non-punitive residue dampening, or speed boost once Aurelia is unlocked."""
    ratio = max(0.0, min(1.0, state.paradox_residue / 100.0))
    if state.aurelia_unlocked:
        # Aurelia converts Paradox Residue from slowdown into speed multiplier
        return 1.0 + 1.2 * ratio
    # Never destroys progress; soft slowdown capped at 0.45x
    return max(0.45, 1.0 - 0.55 * ratio)


def compute_hourly_output(state: SimState, cfg: SimConfig) -> float:
    """Polynomial base output * synergy * residue * tide * bounded ad bonus."""
    base_rate = 30.0
    poly_core = (
        (state.furnace_level ** cfg.output_exponent_alpha)
        * (1.0 + 0.35 * state.botanical_level)
    )
    synergy = compute_synergy_multiplier(state)
    residue_factor = compute_residue_factor(state)
    tide_prod, _ = tide_multiplier(state.hour)

    ad_factor = 1.0
    if cfg.opt_in_rewarded_ads:
        # Bounded daily cap: at most ~18% average uplift even at max daily ads
        effective_fraction = min(1.0, (cfg.daily_ad_cap * 1.5) / 24.0)
        ad_factor = 1.0 + effective_fraction * (cfg.ad_offline_boost - 1.0)

    return base_rate * poly_core * synergy * residue_factor * tide_prod * ad_factor


def _try_buy_upgrades(state: SimState, cfg: SimConfig) -> bool:
    """Purchase highest-ROI affordable upgrades; return True if any progress occurred."""
    bought = False

    # Tier 1-2 core upgrades
    b_cost = upgrade_cost(25.0, state.botanical_level - 1, cfg.cost_growth_rate)
    if state.essence >= b_cost:
        state.essence -= b_cost
        state.botanical_level += 1
        bought = True

    f_cost = upgrade_cost(35.0, state.furnace_level - 1, cfg.cost_growth_rate)
    if state.essence >= f_cost:
        state.essence -= f_cost
        state.furnace_level += 1
        bought = True

    # Layer 3 upgrades: Time-Dilation, Vessel Rewind, Sprite Gene Grafting
    if state.layer >= 3 and cfg.active_recycle_and_build:
        if state.chrono_chamber_level < 12:
            c_cost = upgrade_cost(5.0e6, state.chrono_chamber_level, 1.55)
            if state.essence >= c_cost:
                state.essence -= c_cost
                state.chrono_chamber_level += 1
                bought = True

        if state.echo_resonance < 0.78:
            e_cost = upgrade_cost(8.0e6, int(round(state.echo_resonance * 20)), 1.48)
            if state.essence >= e_cost:
                state.essence -= e_cost
                state.echo_resonance = min(0.78, state.echo_resonance + 0.04)
                bought = True

        if state.sprite_gen < 10 and state.temporal_dust >= 40.0 * state.sprite_gen:
            state.temporal_dust -= 40.0 * state.sprite_gen
            state.sprite_gen += 1
            bought = True

    # Layer 4 upgrades: Astral Circle & Sovereign Avatars
    if state.layer >= 4 and cfg.active_recycle_and_build:
        if state.circle_synergy_level < 30:
            r_cost = upgrade_cost(1.5e9, state.circle_synergy_level, 1.48)
            if state.essence >= r_cost:
                state.essence -= r_cost
                state.circle_synergy_level += 1
                bought = True

        if not state.aurelia_unlocked and state.philosopher_shards >= 3.0:
            state.aurelia_unlocked = True
            state.milestones.setdefault("avatar_aurelia", state.hour)
            bought = True

        if not state.noctis_unlocked and state.philosopher_shards >= 12.0:
            state.noctis_unlocked = True
            state.milestones.setdefault("avatar_noctis", state.hour)
            bought = True

    # Layer 5 upgrades: Parallel Timelines & If-Then Automation
    if state.layer >= 5 and cfg.active_recycle_and_build:
        if state.timeline_count < 3:
            t_cost = 1.0e14 if state.timeline_count == 1 else 3.5e15
            if state.essence >= t_cost:
                state.essence -= t_cost
                state.timeline_count += 1
                state.milestones.setdefault(f"timeline_{state.timeline_count}", state.hour)
                bought = True

        if state.automation_efficiency < 1.0:
            a_cost = upgrade_cost(4.0e13, int(round(state.automation_efficiency * 10)), 1.55)
            if state.essence >= a_cost:
                state.essence -= a_cost
                state.automation_efficiency = min(1.0, state.automation_efficiency + 0.1)
                bought = True

        if not state.sophia_unlocked and state.lifetime_essence >= cfg.sophia_essence:
            state.sophia_unlocked = True
            state.milestones.setdefault("avatar_sophia", state.hour)
            bought = True

    return bought


def _maybe_ascend(state: SimState, cfg: SimConfig) -> bool:
    """Perform Ascension if Shards gain improves total by >= 60% and no major unlock is imminent."""
    if state.layer < 4 or state.run_essence < cfg.ascension_threshold:
        return False

    # Avoid ascending right before an imminent major permanent unlock
    if state.layer >= 5:
        if state.timeline_count == 1 and state.essence >= 0.7 * 1.0e14:
            return False
        if state.timeline_count == 2 and state.essence >= 0.7 * 3.5e15:
            return False
        if not state.sophia_unlocked and state.lifetime_essence >= 0.8 * cfg.sophia_essence:
            return False

    pending_shards = (state.run_essence / cfg.ascension_threshold) ** (1.0 / 3.0)
    if pending_shards <= max(1.0, state.philosopher_shards * 0.60):
        return False

    state.philosopher_shards += pending_shards
    state.ascensions += 1
    state.milestones.setdefault(f"ascension_{state.ascensions}", state.hour)

    # Reset run-level levels while preserving permanent shards, avatars, and layer unlocks
    state.essence = 0.0
    state.run_essence = 0.0
    state.furnace_level = max(2, state.ascensions)
    state.botanical_level = max(2, state.ascensions)
    state.paradox_residue = 0.0
    return True


def _update_layer_unlocks(state: SimState, cfg: SimConfig) -> None:
    """Advance layers monotonically based on lifetime essence."""
    thresholds = [
        (2, cfg.layer2_essence),
        (3, cfg.layer3_essence),
        (4, cfg.layer4_essence),
        (5, cfg.layer5_essence),
    ]
    for target_layer, req in thresholds:
        if state.layer < target_layer and state.lifetime_essence >= req:
            state.layer = target_layer
            state.milestones[f"layer_{target_layer}"] = state.hour


def run_simulation(cfg: SimConfig) -> SimState:
    """Run deterministic simulation from hour 0 to cfg.total_hours."""
    state = SimState()
    steps = int(round(cfg.total_hours / cfg.step_hours))

    for _ in range(steps):
        hourly_out = compute_hourly_output(state, cfg)
        gained = hourly_out * cfg.step_hours

        state.essence += gained
        state.run_essence += gained
        state.lifetime_essence += gained

        # Paradox Residue generation & recycling loop (Layer 2+)
        if state.layer >= 2:
            _, res_rate = tide_multiplier(state.hour)
            generated_res = 2.5 * res_rate * cfg.step_hours
            if cfg.active_recycle_and_build:
                recycle_cap = (3.2 + 0.8 * state.sprite_gen) * cfg.step_hours
                recycled = min(state.paradox_residue + generated_res, recycle_cap)
                state.paradox_residue = max(0.0, state.paradox_residue + generated_res - recycled)
                state.temporal_dust += recycled * 0.6
            else:
                state.paradox_residue = min(100.0, state.paradox_residue + generated_res)

        prev_layer = state.layer
        _update_layer_unlocks(state, cfg)
        progressed = (state.layer > prev_layer) or _try_buy_upgrades(state, cfg) or _maybe_ascend(state, cfg)

        if progressed:
            state.current_stall_hours = 0.0
        else:
            state.current_stall_hours += cfg.step_hours
            state.max_stall_hours = max(state.max_stall_hours, state.current_stall_hours)

        state.hour += cfg.step_hours

    return state


def format_report(label: str, state: SimState) -> str:
    """Format simulation diagnostics as a concise report."""
    lines = [
        f"=== {label} ===",
        f"Final Hour: {state.hour:.1f}h | Highest Layer: {state.layer}/5 | Ascensions: {state.ascensions}",
        f"Lifetime Essence: {state.lifetime_essence:.3e} | Philosopher's Shards: {state.philosopher_shards:.2f}",
        f"Levels -> Botanical: {state.botanical_level}, Furnace: {state.furnace_level}, "
        f"Dilation: {state.chrono_chamber_level}, Echo: {state.echo_resonance*100:.0f}%, "
        f"SpriteGen: {state.sprite_gen}, Circle: {state.circle_synergy_level}, Timelines: {state.timeline_count}",
        f"Avatars -> Aurelia: {state.aurelia_unlocked}, Noctis: {state.noctis_unlocked}, Sophia: {state.sophia_unlocked}",
        f"Max Stall Gap (no upgrade/ascension/layer): {state.max_stall_hours:.1f}h",
        "Milestones (hour reached): "
        + ", ".join(f"{k}={v:.1f}h" for k, v in sorted(state.milestones.items(), key=lambda x: x[1])),
    ]
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser(description="Astral Chrono-Conservatory 0-2000h Economy Simulator")
    parser.add_argument("--hours", type=int, default=2000, help="Total simulated hours (default: 2000)")
    args = parser.parse_args()

    scenarios = [
        ("1. F2P Zero-Ads (Active Recycle & Build)", SimConfig(total_hours=args.hours, opt_in_rewarded_ads=False)),
        ("2. Opt-In Rewarded Ads (Capped 3/day)", SimConfig(total_hours=args.hours, opt_in_rewarded_ads=True)),
        (
            "3. Suboptimal (No Recycling / No Layer 3+ Synergy)",
            SimConfig(total_hours=args.hours, opt_in_rewarded_ads=False, active_recycle_and_build=False),
        ),
    ]

    results: List[tuple[str, SimState]] = []
    for label, cfg in scenarios:
        res = run_simulation(cfg)
        results.append((label, res))
        print(format_report(label, res))
        print()

    # Cross-scenario comparison summary
    f2p_sophia = results[0][1].milestones.get("avatar_sophia")
    ads_sophia = results[1][1].milestones.get("avatar_sophia")
    sub_layer = results[2][1].layer
    print("--- Diagnostic Guardrail Summary ---")
    print(f"F2P Zero-Ads reaches Endgame (Sophia): {f2p_sophia}h")
    print(f"Opt-In Ads reaches Endgame (Sophia):   {ads_sophia}h")
    if f2p_sophia and ads_sophia:
        ratio = ads_sophia / f2p_sophia
        print(f"Ad Speedup Ratio (Ads time / F2P time): {ratio:.3f} (target >= 0.75 so skill dominates ads)")
    print(f"Suboptimal (ignores recycling/synergy) max layer reached: Layer {sub_layer}/5")


if __name__ == "__main__":
    main()

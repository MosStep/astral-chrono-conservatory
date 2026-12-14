"""Unit tests for the Astral Chrono-Conservatory 0-2000h economy simulator."""

import math
import unittest

from economy_sim import SimConfig, compute_residue_factor, run_simulation


class EconomySimTest(unittest.TestCase):
    def test_f2p_zero_ads_reaches_all_5_layers_within_2000h(self) -> None:
        state = run_simulation(SimConfig(total_hours=2000, opt_in_rewarded_ads=False))
        self.assertEqual(state.layer, 5)
        self.assertTrue(state.sophia_unlocked)
        self.assertTrue(math.isfinite(state.lifetime_essence))
        self.assertGreaterEqual(state.ascensions, 1)
        # Ensure progression spans deep into 500-2000h rather than finishing in hour 50
        self.assertGreater(state.milestones.get("layer_4", 0.0), 150.0)
        self.assertGreater(state.milestones.get("avatar_sophia", 0.0), 800.0)

    def test_opt_in_ads_advantage_stays_bounded(self) -> None:
        f2p = run_simulation(SimConfig(total_hours=2000, opt_in_rewarded_ads=False))
        ads = run_simulation(SimConfig(total_hours=2000, opt_in_rewarded_ads=True))
        f2p_end = f2p.milestones["avatar_sophia"]
        ads_end = ads.milestones["avatar_sophia"]
        self.assertLessEqual(ads_end, f2p_end)
        # Bounded: ads shouldn't cut total journey by more than 25%
        self.assertGreaterEqual(ads_end / f2p_end, 0.75)

    def test_suboptimal_no_synergy_hits_soft_wall(self) -> None:
        sub = run_simulation(SimConfig(total_hours=2000, active_recycle_and_build=False))
        self.assertLess(sub.layer, 5)
        self.assertFalse(sub.sophia_unlocked)

    def test_residue_never_breaks_progress_and_aurelia_inverts_it(self) -> None:
        from economy_sim import SimState

        st = SimState(paradox_residue=100.0, aurelia_unlocked=False)
        self.assertGreaterEqual(compute_residue_factor(st), 0.45)

        st.aurelia_unlocked = True
        self.assertGreater(compute_residue_factor(st), 1.0)


if __name__ == "__main__":
    unittest.main()

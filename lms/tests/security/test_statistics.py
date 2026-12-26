# Copyright (c) 2026, TanArtistic and Contributors
# See license.txt

import frappe

from lms.lms import utils
from lms.lms.api import get_chart_details
from lms.lms.test_helpers import BaseTestUtils


class TestStatistics(BaseTestUtils):
	"""Statistics belong to the school team: Moderator and System Manager only."""

	def setUp(self):
		super().setUp()
		self.student = self._create_user("stats.student@example.com", "Stats", "Student", ["LMS Student"])
		self.creator = self._create_user("stats.creator@example.com", "Stats", "Creator", ["Course Creator"])
		self.moderator = self._create_user("stats.moderator@example.com", "Stats", "Mod", ["Moderator"])
		self.manager = self._create_user(
			"stats.manager@example.com", "Stats", "Manager", ["System Manager"], user_type="System User"
		)

	def tearDown(self):
		frappe.set_user("Administrator")
		super().tearDown()

	def test_only_the_team_reads_statistics(self):
		for user in ("Guest", self.student.name, self.creator.name):
			frappe.set_user(user)
			for read in (
				get_chart_details,
				utils.get_course_completion_data,
				lambda: utils.get_chart_data("New Signups"),
				lambda: utils.get_chart_data("Lesson Completion"),
			):
				with self.subTest(user=user), self.assertRaises(frappe.PermissionError):
					read()

	def test_the_team_still_reads_statistics(self):
		for user in (self.moderator.name, self.manager.name):
			frappe.set_user(user)
			with self.subTest(user=user):
				self.assertGreaterEqual(get_chart_details().users, 4)
				self.assertEqual(
					[row["label"] for row in utils.get_course_completion_data()],
					["Completed", "In Progress"],
				)
				self.assertIsInstance(utils.get_chart_data("New Signups"), list)

	def test_statistics_are_not_open_to_guests(self):
		# Fails if a sync with upstream brings allow_guest back.
		for method in (get_chart_details, utils.get_chart_data, utils.get_course_completion_data):
			self.assertNotIn(method, frappe.guest_methods)

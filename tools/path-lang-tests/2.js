module.exports = {
  'ds-ll-add-two-numbers': { java: `check(Solution.toList(Solution.addTwo(Solution.fromList(2, 4, 3), Solution.fromList(5, 6, 4))).equals(Arrays.asList(7, 0, 8)));
check(Solution.toList(Solution.addTwo(Solution.fromList(9, 9), Solution.fromList(1))).equals(Arrays.asList(0, 0, 1)));
check(Solution.toList(Solution.addTwo(Solution.fromList(0), Solution.fromList(0))).equals(Arrays.asList(0)));`,
    cpp: `assert(toList(addTwo(fromList({2, 4, 3}), fromList({5, 6, 4}))) == (std::vector<int>{7, 0, 8}));
assert(toList(addTwo(fromList({9, 9}), fromList({1}))) == (std::vector<int>{0, 0, 1}));
assert(toList(addTwo(fromList({0}), fromList({0}))) == (std::vector<int>{0}));` },
  'ds-ll-swap-pairs': { java: `check(Solution.toList(Solution.swapPairs(Solution.fromList(1, 2, 3, 4, 5))).equals(Arrays.asList(2, 1, 4, 3, 5)));
check(Solution.toList(Solution.swapPairs(Solution.fromList())).isEmpty());
check(Solution.toList(Solution.swapPairs(Solution.fromList(1))).equals(Arrays.asList(1)));
check(Solution.toList(Solution.swapPairs(Solution.fromList(1, 2))).equals(Arrays.asList(2, 1)));`,
    cpp: `assert(toList(swapPairs(fromList({1, 2, 3, 4, 5}))) == (std::vector<int>{2, 1, 4, 3, 5}));
assert(toList(swapPairs(fromList({}))).empty());
assert(toList(swapPairs(fromList({1}))) == (std::vector<int>{1}));
assert(toList(swapPairs(fromList({1, 2}))) == (std::vector<int>{2, 1}));` },
  'ds-ll-reverse-k-group': { java: `for (int n = 0; n < 12; n++) for (int k = 1; k < 6; k++) {
  int[] xs = new int[n]; for (int i = 0; i < n; i++) xs[i] = i;
  List<Integer> exp = new ArrayList<>();
  for (int i = 0; i < n; i += k) { List<Integer> g = new ArrayList<>(); for (int j = i; j < Math.min(i + k, n); j++) g.add(j); if (g.size() == k) Collections.reverse(g); exp.addAll(g); }
  check(Solution.toList(Solution.reverseKGroup(Solution.fromList(xs), k)).equals(exp));
}`,
    cpp: `for (int n = 0; n < 12; n++) for (int k = 1; k < 6; k++) {
  std::vector<int> xs(n); for (int i = 0; i < n; i++) xs[i] = i;
  std::vector<int> exp;
  for (int i = 0; i < n; i += k) { std::vector<int> g; for (int j = i; j < std::min(i + k, n); j++) g.push_back(j); if ((int)g.size() == k) std::reverse(g.begin(), g.end()); exp.insert(exp.end(), g.begin(), g.end()); }
  assert(toList(reverseKGroup(fromList(xs), k)) == exp);
}` },
  'ds-ll-rotate-list': { java: `for (int n = 0; n < 9; n++) for (int k = 0; k < 20; k++) {
  int[] xs = new int[n]; for (int i = 0; i < n; i++) xs[i] = i;
  List<Integer> exp = new ArrayList<>(); int m = n == 0 ? 0 : k % n;
  for (int i = 0; i < n; i++) exp.add(xs[((i - m) % n + n) % n]);
  check(Solution.toList(Solution.rotateRight(Solution.fromList(xs), k)).equals(exp));
}`,
    cpp: `for (int n = 0; n < 9; n++) for (int k = 0; k < 20; k++) {
  std::vector<int> xs(n); for (int i = 0; i < n; i++) xs[i] = i;
  std::vector<int> exp; int m = n == 0 ? 0 : k % n;
  for (int i = 0; i < n; i++) exp.push_back(xs[((i - m) % n + n) % n]);
  assert(toList(rotateRight(fromList(xs), k)) == exp);
}` },
  'ds-ll-sort-list': { java: `Random r = new Random(5);
for (int t = 0; t < 100; t++) { int[] xs = new int[r.nextInt(30)]; for (int i = 0; i < xs.length; i++) xs[i] = r.nextInt(41) - 20;
  int[] e = xs.clone(); Arrays.sort(e); List<Integer> exp = new ArrayList<>(); for (int v : e) exp.add(v);
  check(Solution.toList(Solution.sortList(Solution.fromList(xs))).equals(exp)); }`,
    cpp: `srand(5);
for (int t = 0; t < 100; t++) { std::vector<int> xs(rand() % 30); for (auto& v : xs) v = rand() % 41 - 20;
  auto e = xs; std::sort(e.begin(), e.end()); assert(toList(sortList(fromList(xs))) == e); }` }
};

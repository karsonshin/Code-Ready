module.exports = {
  'al-jump-search': { java: `int[] a = new int[34]; for (int i = 0; i < 34; i++) a[i] = i * 3;
for (int i = 0; i < 34; i++) check(Solution.jumpSearch(a, a[i]) == i);
check(Solution.jumpSearch(a, 4) == -1); check(Solution.jumpSearch(new int[0], 1) == -1); check(Solution.jumpSearch(new int[]{5}, 5) == 0); check(Solution.jumpSearch(a, 1000) == -1);`,
    cpp: `std::vector<int> a; for (int i = 0; i < 34; i++) a.push_back(i * 3);
for (int i = 0; i < 34; i++) assert(jumpSearch(a, a[i]) == i);
assert(jumpSearch(a, 4) == -1); assert(jumpSearch({}, 1) == -1); assert(jumpSearch({5}, 5) == 0); assert(jumpSearch(a, 1000) == -1);` },
  'al-interpolation-search': { java: `int[] a = new int[50]; for (int i = 0; i < 50; i++) a[i] = i * 4;
for (int i = 0; i < 50; i++) check(Solution.interpolationSearch(a, a[i]) == i);
check(Solution.interpolationSearch(a, 3) == -1); check(Solution.interpolationSearch(new int[0], 1) == -1); check(Solution.interpolationSearch(new int[]{7, 7, 7}, 7) == 0);
int[] b = {1, 2, 4, 8, 16, 32, 64, 128, 1000000}; for (int i = 0; i < b.length; i++) check(Solution.interpolationSearch(b, b[i]) == i);`,
    cpp: `std::vector<int> a; for (int i = 0; i < 50; i++) a.push_back(i * 4);
for (int i = 0; i < 50; i++) assert(interpolationSearch(a, a[i]) == i);
assert(interpolationSearch(a, 3) == -1); assert(interpolationSearch({}, 1) == -1); assert(interpolationSearch({7, 7, 7}, 7) == 0);
std::vector<int> b = {1, 2, 4, 8, 16, 32, 64, 128, 1000000}; for (int i = 0; i < (int)b.size(); i++) assert(interpolationSearch(b, b[i]) == i);` },
  'al-exponential-search': { java: `int[] a = new int[100]; for (int i = 0; i < 100; i++) a[i] = 1 + 3 * i;
for (int i = 0; i < 100; i++) check(Solution.exponentialSearch(a, a[i]) == i);
check(Solution.exponentialSearch(a, 2) == -1); check(Solution.exponentialSearch(new int[0], 3) == -1); check(Solution.exponentialSearch(new int[]{4}, 4) == 0); check(Solution.exponentialSearch(a, 1000000) == -1);`,
    cpp: `std::vector<int> a; for (int i = 0; i < 100; i++) a.push_back(1 + 3 * i);
for (int i = 0; i < 100; i++) assert(exponentialSearch(a, a[i]) == i);
assert(exponentialSearch(a, 2) == -1); assert(exponentialSearch({}, 3) == -1); assert(exponentialSearch({4}, 4) == 0); assert(exponentialSearch(a, 1000000) == -1);` },
  'al-comb-sort': { java: `Random r = new Random(1);
for (int t = 0; t < 200; t++) { int[] x = new int[r.nextInt(40)]; for (int i = 0; i < x.length; i++) x[i] = r.nextInt(101) - 50;
  int[] e = x.clone(); Arrays.sort(e); check(Arrays.equals(Solution.combSort(x), e)); }`,
    cpp: `srand(1);
for (int t = 0; t < 200; t++) { std::vector<int> x(rand() % 40); for (auto& v : x) v = rand() % 101 - 50;
  auto e = x; std::sort(e.begin(), e.end()); assert(combSort(x) == e); }` },
  'al-cocktail-sort': { java: `Random r = new Random(2);
for (int t = 0; t < 200; t++) { int[] x = new int[r.nextInt(30)]; for (int i = 0; i < x.length; i++) x[i] = r.nextInt(19) - 9;
  int[] e = x.clone(); Arrays.sort(e); check(Arrays.equals(Solution.cocktailSort(x), e)); }`.replace(/^/, ''),
    cpp: `srand(2);
for (int t = 0; t < 200; t++) { std::vector<int> x(rand() % 30); for (auto& v : x) v = rand() % 19 - 9;
  auto e = x; std::sort(e.begin(), e.end()); assert(cocktailSort(x) == e); }` },
  'al-merge-k-sorted': { java: `Random r = new Random(3);
for (int t = 0; t < 100; t++) { List<int[]> L = new ArrayList<>(); List<Integer> all = new ArrayList<>();
  for (int k = r.nextInt(6); k > 0; k--) { int[] a = new int[r.nextInt(6)]; for (int i = 0; i < a.length; i++) a[i] = r.nextInt(20); Arrays.sort(a); L.add(a); for (int v : a) all.add(v); }
  Collections.sort(all); check(Solution.mergeK(L).equals(all)); }
check(Solution.mergeK(new ArrayList<>()).isEmpty());`,
    cpp: `srand(3);
for (int t = 0; t < 100; t++) { std::vector<std::vector<int>> L; std::vector<int> all;
  for (int k = rand() % 6; k > 0; k--) { std::vector<int> a(rand() % 6); for (auto& v : a) v = rand() % 20; std::sort(a.begin(), a.end()); L.push_back(a); all.insert(all.end(), a.begin(), a.end()); }
  std::sort(all.begin(), all.end()); assert(mergeK(L) == all); }
assert(mergeK({}).empty());` }
};

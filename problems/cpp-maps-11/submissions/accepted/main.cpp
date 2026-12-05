#include <iostream>
#include <string>
#include <algorithm>
#include <vector>
#include <map>
#include <set>
#include <sstream>
using namespace std;

int main() {
    int n, x;
    cin >> n;
    map<int, int> cnt;
    for (int i = 0; i < n; i++) {
        cin >> x;
        cnt[x]++;
    }
    vector<pair<int, int>> v;
    for (auto &p : cnt) v.push_back({-p.second, p.first});
    sort(v.begin(), v.end());
    for (auto &p : v) cout << p.second << " " << -p.first << "\n";
    return 0;
}

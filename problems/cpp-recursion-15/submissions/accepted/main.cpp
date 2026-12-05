#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int fill(vector<string> &m, int x, int y) {
    if (x < 0 || x >= (int)m.size() || y < 0 || y >= (int)m[0].size() || m[x][y] != '.') return 0;
    m[x][y] = '*';
    return 1 + fill(m, x + 1, y) + fill(m, x - 1, y) + fill(m, x, y + 1) + fill(m, x, y - 1);
}

int main() {
    int r, c, sr, sc;
    cin >> r >> c;
    vector<string> m(r);
    for (auto &s : m) cin >> s;
    cin >> sr >> sc;
    int n = fill(m, sr - 1, sc - 1);
    for (auto &s : m) cout << s << "\n";
    cout << n << "\n";
    return 0;
}

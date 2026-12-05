#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int r, c, gen;
    cin >> r >> c >> gen;
    vector<string> m(r);
    for (auto &s : m) cin >> s;
    while (gen--) {
        vector<string> nxt = m;
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) {
                int k = 0;
                for (int di = -1; di <= 1; di++)
                    for (int dj = -1; dj <= 1; dj++) {
                        int x = i + di, y = j + dj;
                        if ((di || dj) && x >= 0 && x < r && y >= 0 && y < c && m[x][y] == '#') k++;
                    }
                if (m[i][j] == '#') nxt[i][j] = (k == 2 || k == 3) ? '#' : '.';
                else nxt[i][j] = k == 3 ? '#' : '.';
            }
        m = nxt;
    }
    for (auto &s : m) cout << s << "\n";
    return 0;
}

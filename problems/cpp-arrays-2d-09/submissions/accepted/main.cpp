#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int r, c;
    cin >> r >> c;
    vector<string> m(r);
    for (auto &s : m) cin >> s;
    int dr[] = {-1, 1, 0, 0}, dc[] = {0, 0, -1, 1};
    for (int i = 0; i < r; i++) {
        for (int j = 0; j < c; j++) {
            if (m[i][j] == '#') {
                cout << '#';
                continue;
            }
            int k = 0;
            for (int d = 0; d < 4; d++) {
                int x = i + dr[d], y = j + dc[d];
                if (x >= 0 && x < r && y >= 0 && y < c && m[x][y] == '#') k++;
            }
            cout << k;
        }
        cout << "\n";
    }
    return 0;
}

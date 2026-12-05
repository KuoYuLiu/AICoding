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
    vector<vector<int>> dist(r, vector<int>(c, -1));
    vector<int> qx, qy;
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++)
            if (m[i][j] == 'S') {
                dist[i][j] = 0;
                qx.push_back(i);
                qy.push_back(j);
            }
    int dr[] = {-1, 1, 0, 0}, dc[] = {0, 0, -1, 1};
    int ans = -1;
    for (size_t h = 0; h < qx.size(); h++) {
        int x = qx[h], y = qy[h];
        if (m[x][y] == 'E') {
            ans = dist[x][y];
            break;
        }
        for (int d = 0; d < 4; d++) {
            int nx = x + dr[d], ny = y + dc[d];
            if (nx >= 0 && nx < r && ny >= 0 && ny < c && m[nx][ny] != '#' && dist[nx][ny] == -1) {
                dist[nx][ny] = dist[x][y] + 1;
                qx.push_back(nx);
                qy.push_back(ny);
            }
        }
    }
    cout << ans << "\n";
    return 0;
}

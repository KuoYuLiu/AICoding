#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

vector<vector<int>> readGrid(int r, int c) {
    vector<vector<int>> g(r, vector<int>(c));
    for (auto &row : g)
        for (int &x : row) cin >> x;
    return g;
}

void printRow(const vector<int> &row) {
    for (size_t j = 0; j < row.size(); j++) cout << (j ? " " : "") << row[j];
    cout << "\n";
}

int main() {
    int r, c, h, w;
    cin >> r >> c >> h >> w;
    auto g = readGrid(r, c);
    int best = -1000000000, bi = 0, bj = 0;
    for (int i = 0; i + h <= r; i++)
        for (int j = 0; j + w <= c; j++) {
            int s = 0;
            for (int x = i; x < i + h; x++)
                for (int y = j; y < j + w; y++) s += g[x][y];
            if (s > best) {
                best = s;
                bi = i;
                bj = j;
            }
        }
    cout << best << " " << bi + 1 << " " << bj + 1 << "\n";
    return 0;
}

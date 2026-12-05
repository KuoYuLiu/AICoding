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
    int r, c;
    cin >> r >> c;
    auto g = readGrid(r, c);
    int dr[] = {-1, 1, 0, 0}, dc[] = {0, 0, -1, 1};
    int per = 0;
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) {
            if (g[i][j] == 0) continue;
            for (int d = 0; d < 4; d++) {
                int x = i + dr[d], y = j + dc[d];
                if (x < 0 || x >= r || y < 0 || y >= c || g[x][y] == 0) per++;
            }
        }
    cout << per << "\n";
    return 0;
}

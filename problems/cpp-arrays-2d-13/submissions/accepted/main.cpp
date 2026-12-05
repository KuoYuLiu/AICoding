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
    vector<vector<int>> g(r, vector<int>(c, 0));
    int dr[] = {0, 1, 0, -1}, dc[] = {1, 0, -1, 0};
    int x = 0, y = 0, d = 0;
    for (int v = 1; v <= r * c; v++) {
        g[x][y] = v;
        int nx = x + dr[d], ny = y + dc[d];
        if (nx < 0 || nx >= r || ny < 0 || ny >= c || g[nx][ny] != 0) {
            d = (d + 1) % 4;
            nx = x + dr[d];
            ny = y + dc[d];
        }
        x = nx;
        y = ny;
    }
    for (auto &row : g) printRow(row);
    return 0;
}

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
    int r, c, i, j;
    cin >> r >> c;
    auto g = readGrid(r, c);
    cin >> i >> j;
    int best = g[0][0];
    for (auto &row : g)
        for (int x : row) best = max(best, x);
    cout << g[i - 1][j - 1] << "\n" << best << "\n";
    return 0;
}

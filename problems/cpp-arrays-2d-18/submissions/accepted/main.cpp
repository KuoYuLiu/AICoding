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
    auto g = readGrid(9, 9);
    bool ok = true;
    for (int k = 0; k < 9; k++) {
        bool row[10] = {false}, col[10] = {false}, box[10] = {false};
        for (int t = 0; t < 9; t++) {
            int a = g[k][t], b = g[t][k], c = g[k / 3 * 3 + t / 3][k % 3 * 3 + t % 3];
            if (row[a] || col[b] || box[c]) ok = false;
            row[a] = col[b] = box[c] = true;
        }
    }
    cout << (ok ? "valid" : "invalid") << "\n";
    return 0;
}

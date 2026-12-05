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
    int n;
    cin >> n;
    auto g = readGrid(n, n);
    int d1 = 0, d2 = 0;
    for (int i = 0; i < n; i++) {
        d1 += g[i][i];
        d2 += g[i][n - 1 - i];
    }
    cout << d1 << " " << d2 << "\n";
    return 0;
}

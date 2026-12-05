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
    int n, m;
    cin >> n >> m;
    auto g = readGrid(n, m);
    for (int i = 0; i < n; i++) {
        int s = 0;
        for (int j = 0; j < m; j++) s += g[i][j];
        cout << s << "\n";
    }
    cout << fixed << setprecision(1);
    for (int j = 0; j < m; j++) {
        int s = 0;
        for (int i = 0; i < n; i++) s += g[i][j];
        cout << (j ? " " : "") << (double)s / n;
    }
    cout << "\n";
    return 0;
}

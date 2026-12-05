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
    bool found = false;
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) {
            bool ok = true;
            for (int k = 0; k < c; k++)
                if (g[i][k] > g[i][j]) ok = false;
            for (int k = 0; k < r; k++)
                if (g[k][j] < g[i][j]) ok = false;
            if (ok) {
                cout << i + 1 << " " << j + 1 << " " << g[i][j] << "\n";
                found = true;
            }
        }
    if (!found) cout << "none\n";
    return 0;
}

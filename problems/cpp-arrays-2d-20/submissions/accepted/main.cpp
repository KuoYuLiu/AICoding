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
    int r, c, k;
    cin >> r >> c >> k;
    auto g = readGrid(r, c);
    for (int i = 0; i < r; i += k) {
        vector<int> row;
        for (int j = 0; j < c; j += k) {
            int s = 0;
            for (int x = i; x < i + k; x++)
                for (int y = j; y < j + k; y++) s += g[x][y];
            row.push_back(s / (k * k));
        }
        printRow(row);
    }
    return 0;
}

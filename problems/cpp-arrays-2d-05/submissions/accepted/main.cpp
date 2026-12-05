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
    for (int j = 0; j < c; j++) {
        vector<int> row;
        for (int i = 0; i < r; i++) row.push_back(g[i][j]);
        printRow(row);
    }
    return 0;
}

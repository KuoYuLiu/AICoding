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
    int r, k, c;
    cin >> r >> k >> c;
    auto A = readGrid(r, k);
    auto B = readGrid(k, c);
    for (int i = 0; i < r; i++) {
        vector<int> row(c, 0);
        for (int j = 0; j < c; j++)
            for (int t = 0; t < k; t++) row[j] += A[i][t] * B[t][j];
        printRow(row);
    }
    return 0;
}

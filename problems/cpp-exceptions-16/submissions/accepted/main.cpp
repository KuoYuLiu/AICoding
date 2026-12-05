#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <stdexcept>
#include <sstream>
#include <map>
using namespace std;

typedef vector<vector<long long>> Matrix;

Matrix multiply(const Matrix &a, const Matrix &b) {
    size_t r = a.size(), k = a[0].size(), c = b[0].size();
    if (k != b.size())
        throw invalid_argument("size mismatch: " + to_string(r) + "x" + to_string(k) + " * " + to_string(b.size()) + "x" + to_string(c));
    Matrix m(r, vector<long long>(c, 0));
    for (size_t i = 0; i < r; i++)
        for (size_t j = 0; j < c; j++)
            for (size_t t = 0; t < k; t++) m[i][j] += a[i][t] * b[t][j];
    return m;
}

int main() {
    int k;
    cin >> k;
    vector<Matrix> ms(k);
    for (auto &m : ms) {
        int r, c;
        cin >> r >> c;
        m.assign(r, vector<long long>(c));
        for (auto &row : m)
            for (auto &x : row) cin >> x;
    }
    try {
        Matrix res = ms[0];
        for (int i = 1; i < k; i++) res = multiply(res, ms[i]);
        for (auto &row : res) {
            for (size_t j = 0; j < row.size(); j++) cout << (j ? " " : "") << row[j];
            cout << "\n";
        }
    } catch (const invalid_argument &e) {
        cout << e.what() << "\n";
    }
    return 0;
}

#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <map>
#include <list>
#include <sstream>
using namespace std;

class Matrix {
public:
    int r, c;
    vector<vector<long long>> a;

    Matrix(int r, int c) : r(r), c(c), a(r, vector<long long>(c, 0)) {}

    Matrix transpose() const {
        Matrix t(c, r);
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) t.a[j][i] = a[i][j];
        return t;
    }

    Matrix multiply(const Matrix &o) const {
        Matrix m(r, o.c);
        for (int i = 0; i < r; i++)
            for (int j = 0; j < o.c; j++)
                for (int k = 0; k < c; k++) m.a[i][j] += a[i][k] * o.a[k][j];
        return m;
    }

    void print() const {
        for (auto &row : a) {
            for (int j = 0; j < c; j++) cout << (j ? " " : "") << row[j];
            cout << "\n";
        }
    }
};

int main() {
    int r, c;
    cin >> r >> c;
    Matrix m(r, c);
    for (auto &row : m.a)
        for (auto &x : row) cin >> x;
    m.multiply(m.transpose()).print();
    return 0;
}

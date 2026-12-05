#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int r, c;
    cin >> r >> c;
    int g[10][10];
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) cin >> g[i][j];
    for (int i = 0; i < r; i++) {
        for (int j = 0; j < c; j++) cout << (j ? " " : "") << g[i][j];
        cout << "\n";
    }
    return 0;
}

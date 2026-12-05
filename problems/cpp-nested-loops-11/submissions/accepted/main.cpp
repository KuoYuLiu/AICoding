#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++)
            cout << (i == 0 || i == n - 1 || j == 0 || j == n - 1 ? '*' : ' ');
        cout << "\n";
    }
    return 0;
}

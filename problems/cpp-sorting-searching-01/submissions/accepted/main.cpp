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
    vector<int> a(n);
    for (int &x : a) cin >> x;
    int x, pos = -1;
    cin >> x;
    for (int i = 0; i < n; i++)
        if (a[i] == x) {
            pos = i + 1;
            break;
        }
    cout << pos << "\n";
    return 0;
}

#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, s, count = 0;
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> s;
        if (s >= 60) count++;
    }
    cout << count << "\n";
    return 0;
}

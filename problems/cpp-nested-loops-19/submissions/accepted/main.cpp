#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    long long ways = 0;
    cin >> n;
    for (int a = 0; a * 50 <= n; a++)
        for (int b = 0; a * 50 + b * 10 <= n; b++)
            for (int c = 0; a * 50 + b * 10 + c * 5 <= n; c++)
                ways++;
    cout << ways << "\n";
    return 0;
}

#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cctype>
using namespace std;

int main() {
    int x;
    cin >> x;
    if (x == 0) cout << "zero\n";
    else if (x > 0) cout << "positive\n";
    else cout << "negative\n";
    return 0;
}

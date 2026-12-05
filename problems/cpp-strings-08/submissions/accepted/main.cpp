#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
#include <cctype>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;
    string joined = a + "_" + b;
    cout << joined << "\n" << joined.size() << "\n";
    return 0;
}

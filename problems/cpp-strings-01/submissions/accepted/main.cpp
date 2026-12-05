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
    string s;
    cin >> s;
    cout << s.size() << "\n" << s[0] << " " << s[s.size() - 1] << "\n";
    return 0;
}

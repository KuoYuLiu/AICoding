#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <fstream>
#include <sstream>
#include <map>
#include <cctype>
using namespace std;

int main() {
    int n, score;
    string name;
    cin >> n;
    ofstream out("scores.txt");
    for (int i = 0; i < n; i++) {
        cin >> name >> score;
        out << name << " " << score << "\n";
    }
    out.close();
    ifstream in("scores.txt");
    int count = 0, sum = 0;
    while (in >> name >> score) {
        if (score >= 60) cout << name << "\n";
        sum += score;
        count++;
    }
    cout << fixed << setprecision(1) << (double)sum / count << "\n";
    return 0;
}

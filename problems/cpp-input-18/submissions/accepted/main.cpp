#include <iostream>
#include <iomanip>
#include <sstream>
#include <string>
using namespace std;

int main() {
    string line;
    getline(cin, line);
    double sum[3] = {0, 0, 0};
    int count = 0;
    while (getline(cin, line)) {
        if (line.empty()) continue;
        stringstream ss(line);
        string name, cell;
        getline(ss, name, ',');
        int total = 0;
        for (int k = 0; k < 3; k++) {
            getline(ss, cell, ',');
            int v = stoi(cell);
            total += v;
            sum[k] += v;
        }
        cout << name << " " << total << "\n";
        count++;
    }
    cout << fixed << setprecision(2) << sum[0] / count << " " << sum[1] / count << " " << sum[2] / count << "\n";
    return 0;
}

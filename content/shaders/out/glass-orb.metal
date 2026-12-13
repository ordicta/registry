#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float3 skyCol_0(float3 d_0, float time_0)
{
    float _S1 = time_0 * 0.30000001192092896f;
    return (mix(float3(0.89999997615814209f, 0.60000002384185791f, 0.40000000596046448f), float3(0.10000000149011612f, 0.20000000298023224f, 0.5f), float3(saturate(d_0.y * 0.5f + 0.5f)) ) + float3(1.0f, 0.89999997615814209f, 0.69999998807907104f) * float3(pow(saturate(dot(d_0, normalize(float3(cos(_S1), 0.40000000596046448f, sin(_S1))))), 40.0f))  * float3(2.0f) ) * float3((0.85000002384185791f + 0.15000000596046448f * sin(d_0.x * 12.0f + time_0))) ;
}

float3 tonemap_0(float3 c_0)
{
    float3 _S2 = max(c_0, float3(0.0f) );
    return _S2 / (float3(1.0f)  + _S2);
}

float3 gammaOut_0(float3 c_1)
{
    return pow(saturate(c_1), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float3 ro_0 = float3(0.0f, 0.0f, 3.0f);
    float3 rd_0 = normalize(float3((float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) , -1.7999999523162842f));
    float b_0 = dot(ro_0, rd_0);
    float h_0 = b_0 * b_0 - (dot(ro_0, ro_0) - 1.0f);
    float3 _S3 = skyCol_0(rd_0, time_1);
    float3 col_0;
    if(h_0 > 0.0f)
    {
        float3 n_0 = normalize(ro_0 + rd_0 * float3((- b_0 - sqrt(h_0))) );
        col_0 = mix(skyCol_0(refract(rd_0, n_0, 0.67000001668930054f), time_1) * float3(0.85000002384185791f, 0.94999998807907104f, 1.0f), skyCol_0(reflect(rd_0, n_0), time_1), float3((0.039999999105930328f + 0.95999997854232788f * pow(1.0f - saturate(dot(- rd_0, n_0)), 5.0f))) );
    }
    else
    {
        col_0 = _S3;
    }
    return float4(gammaOut_0(tonemap_0(col_0 * float3(1.2000000476837158f) )), 1.0f);
}

struct pixelOutput_0
{
    float4 output_0 [[color(0)]];
};

struct Uniforms_0
{
    float2 resolution_0;
    float time_2;
    float flipY_0;
};

struct KernelContext_0
{
    Uniforms_0 constant* u_0;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_0 [[position]], Uniforms_0 constant* u_1 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_0 = u_1;
    float _S4 = pos_0.x;
    float _S5;
    if((u_1->flipY_0) > 0.5f)
    {
        _S5 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S5 = pos_0.y;
    }
    pixelOutput_0 _S6 = { shade_0(float2(_S4, _S5), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_2) };
    return _S6;
}


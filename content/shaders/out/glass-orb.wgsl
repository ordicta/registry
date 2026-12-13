struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn skyCol_0( d_0 : vec3<f32>,  time_1 : f32) -> vec3<f32>
{
    var _S1 : f32 = time_1 * 0.30000001192092896f;
    return (mix(vec3<f32>(0.89999997615814209f, 0.60000002384185791f, 0.40000000596046448f), vec3<f32>(0.10000000149011612f, 0.20000000298023224f, 0.5f), vec3<f32>(saturate(d_0.y * 0.5f + 0.5f))) + vec3<f32>(1.0f, 0.89999997615814209f, 0.69999998807907104f) * vec3<f32>(pow(saturate(dot(d_0, normalize(vec3<f32>(cos(_S1), 0.40000000596046448f, sin(_S1))))), 40.0f)) * vec3<f32>(2.0f)) * vec3<f32>((0.85000002384185791f + 0.15000000596046448f * sin(d_0.x * 12.0f + time_1)));
}

fn tonemap_0( c_0 : vec3<f32>) -> vec3<f32>
{
    var _S2 : vec3<f32> = max(c_0, vec3<f32>(0.0f));
    return _S2 / (vec3<f32>(1.0f) + _S2);
}

fn gammaOut_0( c_1 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_1), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_2 : f32) -> vec4<f32>
{
    const ro_0 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 3.0f);
    var rd_0 : vec3<f32> = normalize(vec3<f32>((vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y), -1.7999999523162842f));
    var b_0 : f32 = dot(ro_0, rd_0);
    var h_0 : f32 = b_0 * b_0 - (dot(ro_0, ro_0) - 1.0f);
    var _S3 : vec3<f32> = skyCol_0(rd_0, time_2);
    var col_0 : vec3<f32>;
    if((h_0 > 0.0f))
    {
        var n_0 : vec3<f32> = normalize(ro_0 + rd_0 * vec3<f32>((- b_0 - sqrt(h_0))));
        col_0 = mix(skyCol_0(refract(rd_0, n_0, 0.67000001668930054f), time_2) * vec3<f32>(0.85000002384185791f, 0.94999998807907104f, 1.0f), skyCol_0(reflect(rd_0, n_0), time_2), vec3<f32>((0.039999999105930328f + 0.95999997854232788f * pow(1.0f - saturate(dot(- rd_0, n_0)), 5.0f))));
    }
    else
    {
        col_0 = _S3;
    }
    return vec4<f32>(gammaOut_0(tonemap_0(col_0 * vec3<f32>(1.2000000476837158f))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S4 : f32 = pos_0.x;
    var _S5 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S5 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S5 = pos_0.y;
    }
    var _S6 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S4, _S5), u_0.resolution_0, u_0.time_0) );
    return _S6;
}

